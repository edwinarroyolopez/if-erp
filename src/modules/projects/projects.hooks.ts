"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectKeys } from "@/lib/react-query/query-keys";
import {
  approveProjectDocumentPage,
  addProjectSprintItems,
  archiveProjectBacklogItem,
  archiveProjectDocumentPage,
  activateProjectRoadmap,
  activateProjectMembership,
  cancelProjectSprint,
  commitBacklogImportFromRoadmap,
  commitProjectRoadmapImport,
  commitProjectDocumentImport,
  completeProjectSprint,
  createProjectBacklogItem,
  createProjectContextSnapshot,
  createProjectDocumentPage,
  createProjectMembership,
  createProjectSprint,
  createProject,
  fetchProjectActivity,
  fetchProject,
  fetchProjectBacklog,
  fetchProjectContextSnapshots,
  fetchProjectDocumentPages,
  fetchProjectDocumentation,
  fetchProjectReadiness,
  fetchProjectRoadmap,
  fetchProjectRoadmaps,
  fetchProjectSprints,
  fetchProjectTeam,
  fetchProjects,
  moveProjectSprintItem,
  prepareProjectDocumentationInterviewPrompt,
  prepareProjectRoadmapPrompt,
  previewBacklogImportFromRoadmap,
  previewProjectDocumentImport,
  previewProjectRoadmapImport,
  removeProjectSprintItem,
  reorderProjectDocumentPages,
  reorderProjectBacklogItems,
  startProjectSprint,
  submitProjectDocumentPageReview,
  updateProjectDocumentPage,
  updateProjectBacklogItem,
  updateProjectDocumentation,
  updateProjectMembership,
  updateProjectRoadmap,
  deactivateProjectMembership,
  type ProjectDocumentPageCreatePayload,
  type ProjectDocumentPageUpdatePayload,
  type ProjectDocumentationUpdatePayload,
  type ProjectRoadmapUpdatePayload,
  type ProjectBacklogItemCreatePayload,
  type ProjectBacklogItemUpdatePayload,
  type ProjectSprintCreatePayload,
  type ProjectActivityFilters,
  type ProjectMembershipCreatePayload,
  type ProjectMembershipUpdatePayload,
  type CreateProjectInput,
} from "./projects.service";
import type {
  ProjectBacklogItem,
  ProjectDocumentPage,
  ProjectMembership,
  ProjectSprintBoardStatus,
} from "@/services/api/api-contracts";

export function useProjects(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.list(organizationId),
    queryFn: ({ signal }) => fetchProjects(signal),
    enabled,
  });
}

export function useProject(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: ({ signal }) => fetchProject(projectId, signal),
    enabled,
  });
}

export function useProjectReadiness(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.readiness(projectId),
    queryFn: ({ signal }) => fetchProjectReadiness(projectId, signal),
    enabled,
  });
}

export function useProjectDocumentation(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.documentation(projectId),
    queryFn: ({ signal }) => fetchProjectDocumentation(projectId, signal),
    enabled,
  });
}

export function useProjectDocumentPages(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.documentPages(projectId),
    queryFn: ({ signal }) => fetchProjectDocumentPages(projectId, signal),
    enabled,
  });
}

export function useProjectContextSnapshots(
  projectId: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: projectKeys.contextSnapshots(projectId),
    queryFn: ({ signal }) => fetchProjectContextSnapshots(projectId, signal),
    enabled,
  });
}

export function useCreateProjectContextSnapshot(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => createProjectContextSnapshot(projectId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.contextSnapshots(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useCreateProjectDocumentPage(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectDocumentPageCreatePayload) =>
      createProjectDocumentPage(projectId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.documentPages(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function usePrepareProjectDocumentationInterviewPrompt(
  projectId: string,
) {
  return useMutation({
    mutationFn: () => prepareProjectDocumentationInterviewPrompt(projectId),
  });
}

export function usePreviewProjectDocumentImport(projectId: string) {
  return useMutation({
    mutationFn: (documentImport: unknown) =>
      previewProjectDocumentImport(projectId, documentImport),
  });
}

export function useCommitProjectDocumentImport(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { documentImport: unknown; previewToken: string }) =>
      commitProjectDocumentImport(projectId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.documentPages(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useUpdateProjectDocumentPage(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      pageId,
      payload,
    }: {
      pageId: string;
      payload: ProjectDocumentPageUpdatePayload;
    }) => updateProjectDocumentPage(projectId, pageId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.documentPages(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useSubmitProjectDocumentPageReview(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (page: ProjectDocumentPage) =>
      submitProjectDocumentPageReview(projectId, page),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: projectKeys.documentPages(projectId),
      });
    },
  });
}

export function useApproveProjectDocumentPage(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (page: ProjectDocumentPage) =>
      approveProjectDocumentPage(projectId, page),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.documentPages(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useArchiveProjectDocumentPage(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (page: ProjectDocumentPage) =>
      archiveProjectDocumentPage(projectId, page),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.documentPages(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useReorderProjectDocumentPages(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (items: Array<{ id: string; sortOrder: number }>) =>
      reorderProjectDocumentPages(projectId, items),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: projectKeys.documentPages(projectId),
      });
    },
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
    queryFn: ({ signal }) => fetchProjectRoadmap(projectId, signal),
    enabled,
  });
}

export function useProjectRoadmaps(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.roadmaps(projectId),
    queryFn: ({ signal }) => fetchProjectRoadmaps(projectId, signal),
    enabled,
  });
}

export function useProjectBacklog(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.backlog(projectId),
    queryFn: ({ signal }) => fetchProjectBacklog(projectId, signal),
    enabled,
  });
}

export function useProjectActivity(
  projectId: string,
  filters: ProjectActivityFilters,
  enabled: boolean,
) {
  return useQuery({
    queryKey: projectKeys.activity(projectId, filters),
    queryFn: ({ signal }) => fetchProjectActivity(projectId, filters, signal),
    enabled,
  });
}

export function useProjectTeam(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.team(projectId),
    queryFn: ({ signal }) => fetchProjectTeam(projectId, signal),
    enabled,
  });
}

function invalidateTeamQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  projectId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: projectKeys.team(projectId) }),
    queryClient.invalidateQueries({ queryKey: projectKeys.readiness(projectId) }),
    queryClient.invalidateQueries({ queryKey: projectKeys.activity(projectId) }),
  ]);
}

export function useCreateProjectMembership(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProjectMembershipCreatePayload) =>
      createProjectMembership(projectId, payload),
    onSuccess: async () => {
      await invalidateTeamQueries(queryClient, projectId);
    },
  });
}

export function useUpdateProjectMembership(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      membershipId,
      payload,
    }: {
      membershipId: string;
      payload: ProjectMembershipUpdatePayload;
    }) => updateProjectMembership(projectId, membershipId, payload),
    onSuccess: async () => {
      await invalidateTeamQueries(queryClient, projectId);
    },
  });
}

export function useDeactivateProjectMembership(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (membership: ProjectMembership) =>
      deactivateProjectMembership(projectId, membership),
    onSuccess: async () => {
      await invalidateTeamQueries(queryClient, projectId);
    },
  });
}

export function useActivateProjectMembership(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (membership: ProjectMembership) =>
      activateProjectMembership(projectId, membership),
    onSuccess: async () => {
      await invalidateTeamQueries(queryClient, projectId);
    },
  });
}

export function usePreviewBacklogImportFromRoadmap(projectId: string) {
  return useMutation({
    mutationFn: () => previewBacklogImportFromRoadmap(projectId),
  });
}

export function useCommitBacklogImportFromRoadmap(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (previewToken: string) =>
      commitBacklogImportFromRoadmap(projectId, previewToken),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.backlog(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useCreateProjectBacklogItem(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ProjectBacklogItemCreatePayload) =>
      createProjectBacklogItem(projectId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.backlog(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useUpdateProjectBacklogItem(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId: string;
      payload: ProjectBacklogItemUpdatePayload;
    }) => updateProjectBacklogItem(projectId, itemId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.backlog(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useReorderProjectBacklogItems(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      items: Array<{ id: string; order: number; expectedVersion: number }>,
    ) => reorderProjectBacklogItems(projectId, items),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: projectKeys.backlog(projectId),
      });
    },
  });
}

export function useArchiveProjectBacklogItem(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: ProjectBacklogItem) =>
      archiveProjectBacklogItem(projectId, item),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.backlog(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useProjectSprints(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: projectKeys.sprints(projectId),
    queryFn: ({ signal }) => fetchProjectSprints(projectId, signal),
    enabled,
  });
}

function invalidateSprintQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  projectId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: projectKeys.sprints(projectId) }),
    queryClient.invalidateQueries({ queryKey: projectKeys.backlog(projectId) }),
    queryClient.invalidateQueries({ queryKey: projectKeys.readiness(projectId) }),
  ]);
}

export function useCreateProjectSprint(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectSprintCreatePayload) =>
      createProjectSprint(projectId, payload),
    onSuccess: async () => {
      await invalidateSprintQueries(queryClient, projectId);
    },
  });
}

export function useAddProjectSprintItems(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sprintId,
      backlogItemIds,
    }: {
      sprintId: string;
      backlogItemIds: string[];
    }) => addProjectSprintItems(projectId, sprintId, backlogItemIds),
    onSuccess: async () => {
      await invalidateSprintQueries(queryClient, projectId);
    },
  });
}

export function useStartProjectSprint(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sprintId: string) => startProjectSprint(projectId, sprintId),
    onSuccess: async () => {
      await invalidateSprintQueries(queryClient, projectId);
    },
  });
}

export function useMoveProjectSprintItem(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sprintId,
      itemId,
      toStatus,
      order,
      expectedVersion,
    }: {
      sprintId: string;
      itemId: string;
      toStatus: ProjectSprintBoardStatus;
      order: number;
      expectedVersion: number;
    }) =>
      moveProjectSprintItem(projectId, sprintId, {
        itemId,
        toStatus,
        order,
        expectedVersion,
      }),
    onSuccess: async () => {
      await invalidateSprintQueries(queryClient, projectId);
    },
  });
}

export function useRemoveProjectSprintItem(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sprintId,
      itemId,
      expectedVersion,
    }: {
      sprintId: string;
      itemId: string;
      expectedVersion: number;
    }) => removeProjectSprintItem(projectId, sprintId, { itemId, expectedVersion }),
    onSuccess: async () => {
      await invalidateSprintQueries(queryClient, projectId);
    },
  });
}

export function useCompleteProjectSprint(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sprintId: string) => completeProjectSprint(projectId, sprintId),
    onSuccess: async () => {
      await invalidateSprintQueries(queryClient, projectId);
    },
  });
}

export function useCancelProjectSprint(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sprintId: string) => cancelProjectSprint(projectId, sprintId),
    onSuccess: async () => {
      await invalidateSprintQueries(queryClient, projectId);
    },
  });
}

export function usePrepareProjectRoadmapPrompt(projectId: string) {
  return useMutation({
    mutationFn: (input: { snapshotId: string; roadmapDraft?: string }) =>
      prepareProjectRoadmapPrompt(projectId, input),
  });
}

export function usePreviewProjectRoadmapImport(projectId: string) {
  return useMutation({
    mutationFn: (roadmapImport: unknown) =>
      previewProjectRoadmapImport(projectId, roadmapImport),
  });
}

export function useCommitProjectRoadmapImport(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { roadmapImport: unknown; previewToken: string }) =>
      commitProjectRoadmapImport(projectId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.roadmaps(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
  });
}

export function useActivateProjectRoadmap(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roadmapId: string) =>
      activateProjectRoadmap(projectId, roadmapId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.roadmaps(projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.readiness(projectId),
        }),
      ]);
    },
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
      await queryClient.invalidateQueries({
        queryKey: projectKeys.list(organizationId),
      });
    },
  });
}
