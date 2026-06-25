"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectKeys } from "@/lib/react-query/query-keys";
import type { ConnectProjectConnectorInput } from "@/services/api/api-contracts";
import {
  connectProjectConnector,
  fetchProjectConnectorMirror,
  fetchProjectConnectorMirrors,
  syncProjectConnector,
} from "./project-integrations.service";

export function useProjectConnectorMirrors(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.integrations.connectors.list(projectId),
    queryFn: () => fetchProjectConnectorMirrors(projectId),
    enabled,
  });
}

export function useProjectConnectorMirror(
  projectId: string,
  mirrorId: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: projectKeys.integrations.connectors.detail(projectId, mirrorId),
    queryFn: () => fetchProjectConnectorMirror(projectId, mirrorId),
    enabled,
  });
}

export function useConnectProjectConnector(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ConnectProjectConnectorInput) =>
      connectProjectConnector(projectId, input),
    onSuccess: async (mirror) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.integrations.connectors.list(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.integrations.connectors.detail(
            projectId,
            mirror.id,
          ),
        }),
      ]);
    },
  });
}

export function useSyncProjectConnector(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mirrorId: string) => syncProjectConnector(projectId, mirrorId),
    onSuccess: async (mirror) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.integrations.connectors.list(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.integrations.connectors.detail(
            projectId,
            mirror.id,
          ),
        }),
      ]);
    },
  });
}
