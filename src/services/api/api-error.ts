import type { ApiErrorPayload } from "./api-contracts";
import { apiErrorPayloadSchema } from "./api-contracts";

function buildFallbackPayload(statusCode: number, requestId?: string): ApiErrorPayload {
  return {
    statusCode,
    reasonCode: "INTERNAL_ERROR",
    message: "The request failed.",
    requestId,
  };
}

export class ApiError extends Error {
  statusCode: number;
  reasonCode: string;
  requestId?: string;
  metadata?: unknown;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.statusCode = payload.statusCode;
    this.reasonCode = payload.reasonCode;
    this.requestId = payload.requestId;
    this.metadata = payload.metadata;
  }
}

export function toApiError(statusCode: number, payload: unknown, requestId?: string) {
  const parsedPayload = apiErrorPayloadSchema.safeParse(payload);

  if (parsedPayload.success) {
    return new ApiError({
      ...parsedPayload.data,
      requestId: parsedPayload.data.requestId ?? requestId,
    });
  }

  return new ApiError(buildFallbackPayload(statusCode, requestId));
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
