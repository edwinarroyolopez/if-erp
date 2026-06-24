"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectKeys } from "@/lib/react-query/query-keys";
import {
  createProject,
  fetchProject,
  fetchProjectDocumentation,
  fetchProjectReadiness,
  fetchProjectRoadmap,
  fetchProjects,
  updateProjectDocumentation,
  updateProjectRoadmap,
  type ProjectDocumentationUpdatePayload,
  type ProjectRoadmapUpdatePayload,
  type CreateProjectInput,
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

export function useProjectReadiness(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.readiness(projectId),
    queryFn: () => fetchProjectReadiness(projectId),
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

export function useUpdateProjectDocumentation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectDocumentationUpdatePayload) =>
      updateProjectDocumentation(projectId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: projectKeys.documentation(projectId),
      });
    },
  });
}

export function useProjectRoadmap(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.roadmap(projectId),
    queryFn: () => fetchProjectRoadmap(projectId),
    enabled,
  });
}

export function useUpdateProjectRoadmap(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectRoadmapUpdatePayload) =>
      updateProjectRoadmap(projectId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: projectKeys.roadmap(projectId),
      });
    },
  });
}

export function useCreateProjectMutation(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProjectInput) => createProject(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectKeys.list(organizationId) });
    },
  });
}
