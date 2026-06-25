import { apiRequest } from "@/services/api/api-client";
import { createRequestId } from "@/services/api/request-id";
import {
  markAllNotificationsReadResponseSchema,
  missionCommandResponseSchema,
  missionCompleteResponseSchema,
  missionDetailResponseSchema,
  missionListResponseSchema,
  missionMediaUploadResponseSchema,
  missionSummarySchema,
  notificationListResponseSchema,
  notificationSchema,
} from "@/services/api/api-contracts";

export function fetchMissions(
  filters: { projectId?: string; status?: string; assignedToMe?: boolean; priority?: string; reviewStatus?: string },
  signal?: AbortSignal,
) {
  const params = new URLSearchParams();
  if (filters.projectId) {
    params.set("projectId", filters.projectId);
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  if (filters.assignedToMe) {
    params.set("assignedToMe", "true");
  }
  if (filters.priority) {
    params.set("priority", filters.priority);
  }
  if (filters.reviewStatus) {
    params.set("reviewStatus", filters.reviewStatus);
  }

  return apiRequest({
    path: `/missions${params.size > 0 ? `?${params.toString()}` : ""}`,
    schema: missionListResponseSchema,
    signal,
  });
}

export function fetchMission(missionId: string, signal?: AbortSignal) {
  return apiRequest({
    path: `/missions/${missionId}`,
    schema: missionDetailResponseSchema,
    signal,
  });
}

export function completeMission(input: string | { missionId: string; pilotObservations?: string }) {
  const missionId = typeof input === "string" ? input : input.missionId;
  return apiRequest({
    path: `/missions/${missionId}/complete`,
    method: "POST",
    body: typeof input === "string" ? {} : { pilotObservations: input.pilotObservations },
    headers: {
      "Idempotency-Key": createRequestId(),
    },
    schema: missionCompleteResponseSchema,
  });
}

export function assignMission(input: { missionId: string; assignedPilotId: string }) {
  return command(`/missions/${input.missionId}/assign`, { assignedPilotId: input.assignedPilotId });
}

export function acceptMission(missionId: string) {
  return command(`/missions/${missionId}/accept`);
}

export function rejectMission(input: { missionId: string; observations: string }) {
  return command(`/missions/${input.missionId}/reject`, { observations: input.observations });
}

export function startMission(missionId: string) {
  return command(`/missions/${missionId}/start`);
}

export function reviewCloseMission(input: { missionId: string; reviewObservations?: string }) {
  return command(`/missions/${input.missionId}/review-close`, { reviewObservations: input.reviewObservations });
}

export function cancelMission(input: { missionId: string; observations?: string }) {
  return command(`/missions/${input.missionId}/cancel`, { observations: input.observations });
}

export function failMission(input: { missionId: string; observations: string }) {
  return command(`/missions/${input.missionId}/fail`, { observations: input.observations });
}

export function uploadMissionMedia(input: { missionId: string; file: File }) {
  const form = new FormData();
  form.append("file", input.file);
  return apiRequest({
    path: `/missions/${input.missionId}/media`,
    method: "POST",
    body: form,
    headers: { "Idempotency-Key": createRequestId() },
    schema: missionMediaUploadResponseSchema,
  });
}

export function createMission(input: {
  organizationId: string;
  projectId: string;
  key: string;
  name: string;
  buildingName: string;
  address: string;
  coordinates?: { lat: number; lng: number };
  scheduledWindow: { startsAt: string; endsAt?: string };
  priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  customerServiceObservations?: string;
  assignedPilotId?: string;
}) {
  return apiRequest({
    path: "/missions",
    method: "POST",
    body: input,
    schema: missionSummarySchema,
  });
}

export function fetchNotifications(signal?: AbortSignal) {
  return apiRequest({ path: "/notifications", schema: notificationListResponseSchema, signal });
}

export function markNotificationRead(notificationId: string) {
  return apiRequest({
    path: `/notifications/${notificationId}/read`,
    method: "POST",
    schema: notificationSchema,
  });
}

export function markAllNotificationsRead() {
  return apiRequest({
    path: "/notifications/read-all",
    method: "POST",
    schema: markAllNotificationsReadResponseSchema,
  });
}

function command(path: string, body?: Record<string, unknown>) {
  return apiRequest({
    path,
    method: "POST",
    body: body ?? {},
    headers: { "Idempotency-Key": createRequestId() },
    schema: missionCommandResponseSchema,
  });
}
