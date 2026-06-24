"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectKeys } from "@/lib/react-query/query-keys";
import { createProject, fetchProjects } from "./projects.service";

export function useProjects(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.list(organizationId),
    queryFn: fetchProjects,
    enabled,
  });
}

export function useCreateProjectMutation(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectKeys.list(organizationId) });
    },
  });
}
