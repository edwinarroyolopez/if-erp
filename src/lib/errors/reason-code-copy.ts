import { isApiError } from "@/services/api/api-error";

const reasonCodeCopy = new Map<string, string>([
  ["AUTH_INVALID_CREDENTIALS", "El correo o la contrasena no son correctos."],
  ["AUTH_ACCOUNT_SUSPENDED", "Tu cuenta no esta disponible. Contacta al administrador."],
  ["AUTH_RATE_LIMITED", "Demasiados intentos. Intenta nuevamente mas tarde."],
  ["AUTH_REFRESH_INVALID", "Tu sesion ya no esta disponible. Inicia sesion nuevamente."],
  ["AUTH_SESSION_REVOKED", "Tu sesion fue revocada. Inicia sesion nuevamente."],
  ["AUTH_SESSION_EXPIRED", "Tu sesion expiro. Inicia sesion nuevamente."],
  ["PERMISSION_DENIED", "No tienes acceso a esta accion."],
  ["MISSION_NOT_COMPLETABLE", "La mision no puede completarse en su estado actual."],
  ["RESOURCE_STATE_CONFLICT", "El estado actual entro en conflicto con tu accion."],
]);

export function getReasonCodeCopy(error: unknown, fallback: string) {
  if (!isApiError(error)) {
    return fallback;
  }

  return reasonCodeCopy.get(error.reasonCode) ?? fallback;
}

export function getReasonCodeRequestId(error: unknown) {
  if (!isApiError(error)) {
    return undefined;
  }

  return error.requestId;
}

export function getSessionStatusCopy(sessionStatus?: string) {
  if (sessionStatus !== "expired") {
    return undefined;
  }

  return "Tu sesion no pudo recuperarse automaticamente. Inicia sesion nuevamente para continuar.";
}
