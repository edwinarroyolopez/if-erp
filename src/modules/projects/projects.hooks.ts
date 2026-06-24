"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectKeys } from "@/lib/react-query/query-keys";
import {
  createProject,
  fetchProject,
  fetchProjectDocumentation,
  fetchProjectRoadmap,
  fetchProjects,
} from "./projects.service";

export function useProjects(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.list(organizationId),
    queryFn: fetchProjects,
    enabled,
  });
}

export function useProject(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => fetchProject(projectId),
    enabled,
  });
}

export function useProjectDocumentation(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.documentation(projectId),
    queryFn: () => fetchProjectDocumentation(projectId),
    enabled,
  });
}

export function useProjectRoadmap(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.roadmap(projectId),
    queryFn: () => fetchProjectRoadmap(projectId),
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
