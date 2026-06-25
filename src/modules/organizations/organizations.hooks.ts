"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authKeys, organizationKeys } from "@/lib/react-query/query-keys";
import type { AuthCapabilitiesResponse, AuthMeResponse } from "@/services/api/api-contracts";
import { sessionStore } from "@/stores/session.store";
import {
  activateOrganization,
  bootstrapOrganization,
  fetchAccessibleOrganizations,
} from "./organizations.service";

export function useAccessibleOrganizations(enabled: boolean) {
  return useQuery({
    queryKey: organizationKeys.accessible(),
    queryFn: ({ signal }) => fetchAccessibleOrganizations(signal),
    enabled,
  });
}

export function useBootstrapOrganizationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bootstrapOrganization,
    onSuccess: (result) => {
      sessionStore.getState().updateAccessToken(result.accessToken);
      setActiveOrganizationInAuthCache(queryClient, result.id);
      void queryClient.invalidateQueries({ queryKey: authKeys.me() });
      void queryClient.invalidateQueries({ queryKey: authKeys.capabilities() });
      void queryClient.invalidateQueries({ queryKey: organizationKeys.accessible() });
    },
  });
}

export function useActivateOrganizationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: activateOrganization,
    onSuccess: (result) => {
      sessionStore.getState().updateAccessToken(result.accessToken);
      setActiveOrganizationInAuthCache(queryClient, result.activeOrganization.id);
      void queryClient.invalidateQueries({ queryKey: authKeys.me() });
      void queryClient.invalidateQueries({ queryKey: authKeys.capabilities() });
      void queryClient.invalidateQueries({ queryKey: organizationKeys.accessible() });
    },
  });
}

function setActiveOrganizationInAuthCache(
  queryClient: ReturnType<typeof useQueryClient>,
  organizationId: string,
) {
  queryClient.setQueryData<AuthMeResponse | undefined>(authKeys.me(), (current) => {
    if (!current) {
      return current;
    }

    return {
      ...current,
      session: {
        ...current.session,
        activeOrganizationId: organizationId,
      },
    };
  });
  queryClient.setQueryData<AuthCapabilitiesResponse | undefined>(
    authKeys.capabilities(),
    (current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        activeOrganizationId: organizationId,
      };
    },
  );
}
