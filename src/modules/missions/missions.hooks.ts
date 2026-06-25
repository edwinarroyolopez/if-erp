"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mediaBatchKeys, missionKeys, notificationKeys } from "@/lib/react-query/query-keys";
import {
  acceptMission,
  assignMission,
  cancelMission,
  completeMission,
  createMission,
  failMission,
  fetchMission,
  fetchMissions,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  rejectMission,
  reviewCloseMission,
  startMission,
  uploadMissionMedia,
} from "./missions.service";

export function useMissions(
  organizationId: string,
  filters: { projectId?: string; status?: string; assignedToMe?: boolean; priority?: string; reviewStatus?: string },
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

export function useMissionCommandMutation(missionId: string) {
  const queryClient = useQueryClient();
  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: missionKeys.all }),
      queryClient.invalidateQueries({ queryKey: missionKeys.detail(missionId) }),
      queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
    ]);
  };
  return {
    assign: useMutation({ mutationFn: assignMission, onSuccess: invalidate }),
    accept: useMutation({ mutationFn: () => acceptMission(missionId), onSuccess: invalidate }),
    reject: useMutation({ mutationFn: rejectMission, onSuccess: invalidate }),
    start: useMutation({ mutationFn: () => startMission(missionId), onSuccess: invalidate }),
    upload: useMutation({ mutationFn: uploadMissionMedia, onSuccess: invalidate }),
    complete: useMutation({ mutationFn: completeMission, onSuccess: invalidate }),
    reviewClose: useMutation({ mutationFn: reviewCloseMission, onSuccess: invalidate }),
    cancel: useMutation({ mutationFn: cancelMission, onSuccess: invalidate }),
    fail: useMutation({ mutationFn: failMission, onSuccess: invalidate }),
  };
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

export function useNotifications(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: notificationKeys.list(organizationId),
    queryFn: ({ signal }) => fetchNotifications(signal),
    enabled,
  });
}

export function useNotificationMutations(organizationId: string) {
  const queryClient = useQueryClient();
  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: notificationKeys.list(organizationId) });
  };
  return {
    markRead: useMutation({ mutationFn: markNotificationRead, onSuccess: invalidate }),
    markAllRead: useMutation({ mutationFn: markAllNotificationsRead, onSuccess: invalidate }),
  };
}
