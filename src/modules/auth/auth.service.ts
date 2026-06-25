import { z } from "zod";
import { apiRequest } from "@/services/api/api-client";
import {
  authCapabilitiesResponseSchema,
  authMeResponseSchema,
  authWebSessionResponseSchema,
  sessionListResponseSchema,
} from "@/services/api/api-contracts";

const successResponseSchema = z.object({
  success: z.boolean(),
});

export function loginWithPassword(input: { email: string; password: string }) {
  return apiRequest({
    path: "/auth/web/login",
    method: "POST",
    body: input,
    schema: authWebSessionResponseSchema,
    skipAuth: true,
  });
}

export function fetchAuthMe(signal?: AbortSignal) {
  return apiRequest({
    path: "/auth/me",
    schema: authMeResponseSchema,
    signal,
  });
}

export function fetchAuthCapabilities(signal?: AbortSignal) {
  return apiRequest({
    path: "/auth/capabilities",
    schema: authCapabilitiesResponseSchema,
    signal,
  });
}

export function fetchAuthSessions(signal?: AbortSignal) {
  return apiRequest({
    path: "/auth/sessions",
    schema: sessionListResponseSchema,
    signal,
  });
}

export function logoutWebSession() {
  return apiRequest({
    path: "/auth/web/logout",
    method: "POST",
    schema: successResponseSchema,
  });
}

export function logoutAllWebSessions() {
  return apiRequest({
    path: "/auth/web/logout-all",
    method: "POST",
    schema: successResponseSchema,
  });
}

export function revokeSession(sessionId: string) {
  return apiRequest({
    path: `/auth/sessions/${sessionId}`,
    method: "DELETE",
    schema: successResponseSchema,
  });
}
