"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mediaBatchKeys, missionKeys } from "@/lib/react-query/query-keys";
import { completeMission, createMission, fetchMission, fetchMissions } from "./missions.service";

export function useMissions(
  organizationId: string,
  filters: { projectId?: string; status?: string },
  enabled: boolean,
) {
  return useQuery({
    queryKey: missionKeys.list(organizationId, filters),
    queryFn: ({ signal }) => fetchMissions(filters, signal),
    enabled,
  });
}

export function useMission(missionId: string, enabled: boolean) {
  return useQuery({
    queryKey: missionKeys.detail(missionId),
    queryFn: ({ signal }) => fetchMission(missionId, signal),
    enabled,
  });
}

export function useCompleteMission(missionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => completeMission(missionId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: missionKeys.all }),
        queryClient.invalidateQueries({ queryKey: mediaBatchKeys.all }),
      ]);
    },
  });
}

export function useCreateMissionMutation(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMission,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: missionKeys.list(organizationId) });
    },
  });
}
