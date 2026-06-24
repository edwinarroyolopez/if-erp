"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authKeys, organizationKeys } from "@/lib/react-query/query-keys";
import { sessionStore } from "@/stores/session.store";
import {
  activateOrganization,
  bootstrapOrganization,
  fetchAccessibleOrganizations,
} from "./organizations.service";

export function useAccessibleOrganizations(enabled: boolean) {
  return useQuery({
    queryKey: organizationKeys.accessible(),
    queryFn: fetchAccessibleOrganizations,
    enabled,
  });
}

export function useBootstrapOrganizationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bootstrapOrganization,
    onSuccess: async (result) => {
      sessionStore.getState().updateAccessToken(result.accessToken);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
        queryClient.invalidateQueries({ queryKey: authKeys.capabilities() }),
        queryClient.invalidateQueries({ queryKey: organizationKeys.accessible() }),
      ]);
    },
  });
}

export function useActivateOrganizationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activateOrganization,
    onSuccess: async (result) => {
      sessionStore.getState().updateAccessToken(result.accessToken);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
        queryClient.invalidateQueries({ queryKey: authKeys.capabilities() }),
        queryClient.invalidateQueries({ queryKey: organizationKeys.accessible() }),
      ]);
    },
  });
}
