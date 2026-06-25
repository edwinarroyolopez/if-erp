import { apiRequest } from "@/services/api/api-client";
import { createRequestId } from "@/services/api/request-id";
import {
  missionSummarySchema,
  missionCompleteResponseSchema,
  missionDetailResponseSchema,
  missionListResponseSchema,
} from "@/services/api/api-contracts";

export function fetchMissions(
  filters: { projectId?: string; status?: string },
  signal?: AbortSignal,
) {
  const params = new URLSearchParams();
  if (filters.projectId) {
    params.set("projectId", filters.projectId);
  }
  if (filters.status) {
    params.set("status", filters.status);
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

export function completeMission(missionId: string) {
  return apiRequest({
    path: `/missions/${missionId}/complete`,
    method: "POST",
    headers: {
      "Idempotency-Key": createRequestId(),
    },
    schema: missionCompleteResponseSchema,
  });
}

export function createMission(input: {
  organizationId: string;
  projectId: string;
  key: string;
  name: string;
  status?: "DRAFT" | "PLANNED" | "READY" | "IN_PROGRESS";
}) {
  return apiRequest({
    path: "/missions",
    method: "POST",
    body: input,
    schema: missionSummarySchema,
  });
}
