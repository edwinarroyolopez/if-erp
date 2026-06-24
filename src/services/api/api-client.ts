import type { ZodType } from "zod";
import { getPublicEnv } from "@/config/env";
import { clearBrowserQueryClient } from "@/lib/react-query/query-client";
import { sessionStore } from "@/stores/session.store";
import { authWebSessionResponseSchema } from "./api-contracts";
import { ApiError, isApiError, toApiError } from "./api-error";
import { createRequestId } from "./request-id";
import { runRefreshSingleFlight } from "./refresh-coordinator";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type ApiRequestOptions<TData> = {
  path: string;
  method?: HttpMethod;
  body?: BodyInit | Record<string, unknown> | null;
  headers?: HeadersInit;
  signal?: AbortSignal;
  schema?: ZodType<TData>;
  skipAuth?: boolean;
  requestId?: string;
};

type ApiClientConfig = {
  onSessionInvalid?: (error: ApiError) => void;
};

const NON_REFRESHABLE_PATHS = new Set(["/auth/web/login", "/auth/web/register", "/auth/web/refresh"]);
const SESSION_RESET_REASON_CODES = new Set([
  "AUTH_REFRESH_INVALID",
  "AUTH_REFRESH_REPLAY_DETECTED",
  "AUTH_SESSION_REVOKED",
  "AUTH_SESSION_EXPIRED",
  "AUTH_ACCOUNT_SUSPENDED",
]);

let apiClientConfig: ApiClientConfig = {};

export function configureApiClient(config: ApiClientConfig) {
  apiClientConfig = config;
}

export async function apiRequest<TData>(options: ApiRequestOptions<TData>) {
  return requestWithOptionalRefresh(options, false);
}

async function requestWithOptionalRefresh<TData>(
  options: ApiRequestOptions<TData>,
  hasRetried: boolean,
): Promise<TData> {
  try {
    return await executeRequest(options);
  } catch (error) {
    if (!shouldRefreshRequest(error, options, hasRetried)) {
      if (isApiError(error) && shouldResetSession(error) && hasRetried) {
        resetClientSession(error);
      }

      throw error;
    }

    const refreshResult = await refreshAccessToken();
    sessionStore.getState().updateAccessToken(refreshResult.accessToken);
    return requestWithOptionalRefresh(options, true);
  }
}

async function executeRequest<TData>(options: ApiRequestOptions<TData>): Promise<TData> {
  const method = options.method ?? "GET";
  const url = buildApiUrl(options.path);
  const requestId = options.requestId ?? (method === "GET" ? undefined : createRequestId());
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (requestId) {
    headers.set("X-Request-Id", requestId);
  }

  const accessToken = sessionStore.getState().accessToken;
  if (!options.skipAuth && accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const body = buildRequestBody(options.body, headers);
  const response = await fetch(url, {
    method,
    body,
    credentials: "include",
    headers,
    signal: options.signal,
  });

  const responseBody = await readResponseBody(response);
  const responseRequestId = response.headers.get("x-request-id") ?? response.headers.get("X-Request-Id") ?? undefined;

  if (!response.ok) {
    throw toApiError(response.status, responseBody, responseRequestId ?? requestId);
  }

  if (!options.schema) {
    return responseBody as TData;
  }

  return options.schema.parse(responseBody);
}

export async function refreshAccessToken() {
  return runRefreshSingleFlight(async () => {
    const response = await executeRequest({
      path: "/auth/web/refresh",
      method: "POST",
      skipAuth: true,
      schema: authWebSessionResponseSchema,
    });

    return { accessToken: response.accessToken };
  }).catch((error: unknown) => {
    if (isApiError(error) && shouldResetSession(error)) {
      resetClientSession(error);
    }

    throw error;
  });
}

function shouldRefreshRequest(
  error: unknown,
  options: ApiRequestOptions<unknown>,
  hasRetried: boolean,
) {
  if (!isApiError(error)) {
    return false;
  }

  if (hasRetried || options.skipAuth || NON_REFRESHABLE_PATHS.has(options.path)) {
    return false;
  }

  return error.statusCode === 401;
}

function shouldResetSession(error: ApiError) {
  return SESSION_RESET_REASON_CODES.has(error.reasonCode);
}

function resetClientSession(error: ApiError) {
  sessionStore.getState().clear();
  clearBrowserQueryClient();
  apiClientConfig.onSessionInvalid?.(error);
}

function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl = getPublicEnv().NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, "");

  return `${baseUrl}/api/v1${normalizedPath}`;
}

function buildRequestBody(body: ApiRequestOptions<unknown>["body"], headers: Headers) {
  if (body === null || body === undefined) {
    return undefined;
  }

  if (body instanceof FormData || body instanceof URLSearchParams || body instanceof Blob) {
    return body;
  }

  headers.set("Content-Type", "application/json");
  return JSON.stringify(body);
}

async function readResponseBody(response: Response) {
  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();
  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}
