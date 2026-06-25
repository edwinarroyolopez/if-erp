"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientKeys } from "@/lib/react-query/query-keys";
import { createClient, fetchClients } from "./clients.service";

export function useClients(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: clientKeys.list(organizationId),
    queryFn: ({ signal }) => fetchClients(signal),
    enabled,
  });
}

export function useCreateClientMutation(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createClient,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: clientKeys.list(organizationId) });
    },
  });
}
