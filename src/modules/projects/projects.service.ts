import { apiRequest } from "@/services/api/api-client";
import { createRequestId } from "@/services/api/request-id";
import {
  projectDetailSchema,
  projectContextSnapshotListResponseSchema,
  projectBacklogImportCommitResponseSchema,
  projectBacklogImportPreviewResponseSchema,
  projectBacklogItemSchema,
  projectBacklogListResponseSchema,
  projectBacklogReorderResponseSchema,
  projectActivityResponseSchema,
  projectMembershipSchema,
  projectTeamResponseSchema,
  projectSprintListResponseSchema,
  projectSprintSchema,
  projectContextSnapshotSchema,
  projectDocumentImportCommitResponseSchema,
  projectDocumentImportPreviewResponseSchema,
  projectDocumentPageListResponseSchema,
  projectDocumentPageSchema,
  projectDocumentationPromptResponseSchema,
  projectDocumentationSchema,
  projectListResponseSchema,
  projectReadinessSchema,
  projectRoadmapImportPreviewResponseSchema,
  projectRoadmapPromptResponseSchema,
  projectRoadmapSchema,
  versionedProjectRoadmapListResponseSchema,
  versionedProjectRoadmapSchema,
  type ProjectDetail,
  type ProjectBacklogImportCommitResponse,
  type ProjectBacklogImportPreviewResponse,
  type ProjectBacklogItem,
  type ProjectBacklogListResponse,
  type ProjectBacklogReorderResponse,
  type ProjectActivityEventType,
  type ProjectMembership,
  type ProjectMembershipRole,
  type ProjectMembershipStatus,
  type ProjectActivityResourceKind,
  type ProjectActivityResponse,
  type ProjectTeamResponse,
  type ProjectSprint,
  type ProjectSprintBoardStatus,
  type ProjectSprintListResponse,
  type ProjectContextSnapshot,
  type ProjectDocumentPage,
  type ProjectDocumentPageCreatePayload,
  type ProjectDocumentPageUpdatePayload,
  type ProjectDocumentImportCommitResponse,
  type ProjectDocumentImportPreviewResponse,
  type ProjectDocumentationPromptResponse,
  type ProjectDocumentation,
  type ProjectDocumentationUpdatePayload,
  type ProjectKind,
  type ProjectReadiness,
  type ProjectRoadmap,
  type ProjectRoadmapImportPreviewResponse,
  type ProjectRoadmapPromptResponse,
  type ProjectRoadmapUpdatePayload,
  type VersionedProjectRoadmap,
} from "@/services/api/api-contracts";

const createProjectResponseSchema = projectDetailSchema;

export type CreateProjectInput = {
  organizationId: string;
  projectKind: ProjectKind;
  clientId?: string;
  key?: string;
  name: string;
  description?: string;
  objective?: string;
  ownerUserId?: string;
  startDate?: string;
  targetDate?: string;
  accessRoleIds?: string[];
};

export function fetchProjects(signal?: AbortSignal) {
  return apiRequest({
    path: "/projects",
    schema: projectListResponseSchema,
    signal,
  });
}

export function fetchProject(projectId: string, signal?: AbortSignal) {
  return apiRequest<ProjectDetail>({
    path: `/projects/${projectId}`,
    schema: projectDetailSchema,
    signal,
  });
}

export function fetchProjectReadiness(projectId: string, signal?: AbortSignal) {
  return apiRequest<ProjectReadiness>({
    path: `/projects/${projectId}/readiness`,
    schema: projectReadinessSchema,
    signal,
  });
}

export function fetchProjectDocumentation(projectId: string, signal?: AbortSignal) {
  return apiRequest<ProjectDocumentation>({
    path: `/projects/${projectId}/documentation`,
    schema: projectDocumentationSchema,
    signal,
  });
}

export function fetchProjectDocumentPages(projectId: string, signal?: AbortSignal) {
  return apiRequest({
    path: `/projects/${projectId}/document-pages`,
    schema: projectDocumentPageListResponseSchema,
    signal,
  });
}

export function fetchProjectContextSnapshots(projectId: string, signal?: AbortSignal) {
  return apiRequest({
    path: `/projects/${projectId}/context-snapshots`,
    schema: projectContextSnapshotListResponseSchema,
    signal,
  });
}

export function createProjectContextSnapshot(projectId: string) {
  return apiRequest<ProjectContextSnapshot>({
    path: `/projects/${projectId}/context-snapshots`,
    method: "POST",
    headers: {
      "Idempotency-Key": `context-snapshot-create-${createRequestId()}`,
    },
    schema: projectContextSnapshotSchema,
  });
}

export function prepareProjectDocumentationInterviewPrompt(projectId: string) {
  return apiRequest<ProjectDocumentationPromptResponse>({
    path: `/projects/${projectId}/prompts/documentation-interview`,
    method: "POST",
    schema: projectDocumentationPromptResponseSchema,
  });
}

export function previewProjectDocumentImport(
  projectId: string,
  documentImport: unknown,
) {
  return apiRequest<ProjectDocumentImportPreviewResponse>({
    path: `/projects/${projectId}/document-imports/preview`,
    method: "POST",
    body: { documentImport },
    schema: projectDocumentImportPreviewResponseSchema,
  });
}

export function commitProjectDocumentImport(
  projectId: string,
  input: { documentImport: unknown; previewToken: string },
) {
  return apiRequest<ProjectDocumentImportCommitResponse>({
    path: `/projects/${projectId}/document-imports/commit`,
    method: "POST",
    body: input,
    headers: {
      "Idempotency-Key": `document-import-commit-${createRequestId()}`,
    },
    schema: projectDocumentImportCommitResponseSchema,
  });
}

export function fetchProjectRoadmap(projectId: string, signal?: AbortSignal) {
  return apiRequest<ProjectRoadmap>({
    path: `/projects/${projectId}/roadmap`,
    schema: projectRoadmapSchema,
    signal,
  });
}

export function fetchProjectRoadmaps(projectId: string, signal?: AbortSignal) {
  return apiRequest({
    path: `/projects/${projectId}/roadmaps`,
    schema: versionedProjectRoadmapListResponseSchema,
    signal,
  });
}

export function fetchProjectBacklog(projectId: string, signal?: AbortSignal) {
  return apiRequest<ProjectBacklogListResponse>({
    path: `/projects/${projectId}/backlog`,
    schema: projectBacklogListResponseSchema,
    signal,
  });
}

export type ProjectActivityFilters = {
  type?: ProjectActivityEventType | "";
  resourceKind?: ProjectActivityResourceKind | "";
  limit?: number;
  cursor?: string;
  from?: string;
  to?: string;
};

export function fetchProjectActivity(
  projectId: string,
  filters: ProjectActivityFilters = {},
  signal?: AbortSignal,
) {
  const searchParams = new URLSearchParams();
  if (filters.type) searchParams.set("type", filters.type);
  if (filters.resourceKind) searchParams.set("resourceKind", filters.resourceKind);
  if (filters.limit) searchParams.set("limit", String(filters.limit));
  if (filters.cursor) searchParams.set("cursor", filters.cursor);
  if (filters.from) searchParams.set("from", filters.from);
  if (filters.to) searchParams.set("to", filters.to);
  const query = searchParams.toString();

  return apiRequest<ProjectActivityResponse>({
    path: `/projects/${projectId}/activity${query ? `?${query}` : ""}`,
    schema: projectActivityResponseSchema,
    signal,
  });
}

export function fetchProjectTeam(projectId: string, signal?: AbortSignal) {
  return apiRequest<ProjectTeamResponse>({
    path: `/projects/${projectId}/team`,
    schema: projectTeamResponseSchema,
    signal,
  });
}

export type ProjectMembershipCreatePayload = {
  userId?: string;
  displayName: string;
  email?: string;
  role: ProjectMembershipRole;
  capacity: number;
  status?: Extract<ProjectMembershipStatus, "PLANNED" | "ACTIVE">;
};

export type ProjectMembershipUpdatePayload = Partial<
  Pick<ProjectMembershipCreatePayload, "userId" | "displayName" | "email" | "role" | "capacity">
> & { expectedVersion: number };

export function createProjectMembership(
  projectId: string,
  payload: ProjectMembershipCreatePayload,
) {
  return apiRequest<ProjectMembership>({
    path: `/projects/${projectId}/team`,
    method: "POST",
    body: payload,
    headers: {
      "Idempotency-Key": `team-create-${createRequestId()}`,
    },
    schema: projectMembershipSchema,
  });
}

export function updateProjectMembership(
  projectId: string,
  membershipId: string,
  payload: ProjectMembershipUpdatePayload,
) {
  return apiRequest<ProjectMembership>({
    path: `/projects/${projectId}/team/${membershipId}`,
    method: "PATCH",
    body: payload,
    schema: projectMembershipSchema,
  });
}

export function deactivateProjectMembership(
  projectId: string,
  membership: ProjectMembership,
) {
  return apiRequest<ProjectMembership>({
    path: `/projects/${projectId}/team/${membership.id}/deactivate`,
    method: "POST",
    body: { expectedVersion: membership.version },
    schema: projectMembershipSchema,
  });
}

export function activateProjectMembership(
  projectId: string,
  membership: ProjectMembership,
) {
  return apiRequest<ProjectMembership>({
    path: `/projects/${projectId}/team/${membership.id}/activate`,
    method: "POST",
    body: { expectedVersion: membership.version },
    schema: projectMembershipSchema,
  });
}

export function previewBacklogImportFromRoadmap(projectId: string) {
  return apiRequest<ProjectBacklogImportPreviewResponse>({
    path: `/projects/${projectId}/backlog/import-from-roadmap/preview`,
    method: "POST",
    schema: projectBacklogImportPreviewResponseSchema,
  });
}

export function commitBacklogImportFromRoadmap(
  projectId: string,
  previewToken: string,
) {
  return apiRequest<ProjectBacklogImportCommitResponse>({
    path: `/projects/${projectId}/backlog/import-from-roadmap/commit`,
    method: "POST",
    body: { previewToken },
    headers: {
      "Idempotency-Key": `backlog-import-commit-${createRequestId()}`,
    },
    schema: projectBacklogImportCommitResponseSchema,
  });
}

export function prepareProjectRoadmapPrompt(
  projectId: string,
  input: { snapshotId: string; roadmapDraft?: string },
) {
  return apiRequest<ProjectRoadmapPromptResponse>({
    path: `/projects/${projectId}/prompts/roadmap`,
    method: "POST",
    body: input,
    schema: projectRoadmapPromptResponseSchema,
  });
}

export function previewProjectRoadmapImport(
  projectId: string,
  roadmapImport: unknown,
) {
  return apiRequest<ProjectRoadmapImportPreviewResponse>({
    path: `/projects/${projectId}/roadmap-imports/preview`,
    method: "POST",
    body: { roadmapImport },
    schema: projectRoadmapImportPreviewResponseSchema,
  });
}

export function commitProjectRoadmapImport(
  projectId: string,
  input: { roadmapImport: unknown; previewToken: string },
) {
  return apiRequest<VersionedProjectRoadmap>({
    path: `/projects/${projectId}/roadmap-imports/commit`,
    method: "POST",
    body: input,
    headers: {
      "Idempotency-Key": `roadmap-import-commit-${createRequestId()}`,
    },
    schema: versionedProjectRoadmapSchema,
  });
}

export function activateProjectRoadmap(projectId: string, roadmapId: string) {
  return apiRequest<VersionedProjectRoadmap>({
    path: `/projects/${projectId}/roadmaps/${roadmapId}/activate`,
    method: "POST",
    schema: versionedProjectRoadmapSchema,
  });
}

export type ProjectBacklogItemCreatePayload = Omit<
  ProjectBacklogItem,
  | "id"
  | "organizationId"
  | "projectId"
  | "version"
  | "createdBy"
  | "updatedBy"
  | "createdAt"
  | "updatedAt"
  | "archivedAt"
>;

export type ProjectBacklogItemUpdatePayload = Partial<
  Pick<
    ProjectBacklogItem,
    | "title"
    | "description"
    | "type"
    | "priority"
    | "estimate"
    | "status"
    | "acceptanceCriteria"
    | "sourceReferences"
    | "traceability"
    | "assigneeId"
  >
> & { expectedVersion: number };

export function createProjectBacklogItem(
  projectId: string,
  input: ProjectBacklogItemCreatePayload,
) {
  return apiRequest<ProjectBacklogItem>({
    path: `/projects/${projectId}/backlog`,
    method: "POST",
    body: input,
    headers: {
      "Idempotency-Key": `backlog-create-${createRequestId()}`,
    },
    schema: projectBacklogItemSchema,
  });
}

export function updateProjectBacklogItem(
  projectId: string,
  itemId: string,
  input: ProjectBacklogItemUpdatePayload,
) {
  return apiRequest<ProjectBacklogItem>({
    path: `/projects/${projectId}/backlog/${itemId}`,
    method: "PATCH",
    body: input,
    schema: projectBacklogItemSchema,
  });
}

export function reorderProjectBacklogItems(
  projectId: string,
  items: Array<{ id: string; order: number; expectedVersion: number }>,
) {
  return apiRequest<ProjectBacklogReorderResponse>({
    path: `/projects/${projectId}/backlog/reorder`,
    method: "POST",
    body: { items },
    headers: {
      "Idempotency-Key": `backlog-reorder-${createRequestId()}`,
    },
    schema: projectBacklogReorderResponseSchema,
  });
}

export function archiveProjectBacklogItem(
  projectId: string,
  item: ProjectBacklogItem,
) {
  return apiRequest<ProjectBacklogItem>({
    path: `/projects/${projectId}/backlog/${item.id}/archive`,
    method: "POST",
    body: { expectedVersion: item.version },
    schema: projectBacklogItemSchema,
  });
}

export type ProjectSprintCreatePayload = {
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
};

export function fetchProjectSprints(projectId: string, signal?: AbortSignal) {
  return apiRequest<ProjectSprintListResponse>({
    path: `/projects/${projectId}/sprints`,
    schema: projectSprintListResponseSchema,
    signal,
  });
}

export function fetchProjectSprint(
  projectId: string,
  sprintId: string,
  signal?: AbortSignal,
) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints/${sprintId}`,
    schema: projectSprintSchema,
    signal,
  });
}

export function createProjectSprint(
  projectId: string,
  input: ProjectSprintCreatePayload,
) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints`,
    method: "POST",
    body: input,
    headers: {
      "Idempotency-Key": `sprint-create-${createRequestId()}`,
    },
    schema: projectSprintSchema,
  });
}

export function addProjectSprintItems(
  projectId: string,
  sprintId: string,
  backlogItemIds: string[],
) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints/${sprintId}/add-items`,
    method: "POST",
    body: { backlogItemIds },
    headers: {
      "Idempotency-Key": `sprint-add-items-${createRequestId()}`,
    },
    schema: projectSprintSchema,
  });
}

export function startProjectSprint(projectId: string, sprintId: string) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints/${sprintId}/start`,
    method: "POST",
    headers: {
      "Idempotency-Key": `sprint-start-${createRequestId()}`,
    },
    schema: projectSprintSchema,
  });
}

export function completeProjectSprint(projectId: string, sprintId: string) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints/${sprintId}/complete`,
    method: "POST",
    headers: {
      "Idempotency-Key": `sprint-complete-${createRequestId()}`,
    },
    schema: projectSprintSchema,
  });
}

export function cancelProjectSprint(projectId: string, sprintId: string) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints/${sprintId}/cancel`,
    method: "POST",
    headers: {
      "Idempotency-Key": `sprint-cancel-${createRequestId()}`,
    },
    schema: projectSprintSchema,
  });
}

export function moveProjectSprintItem(
  projectId: string,
  sprintId: string,
  input: {
    itemId: string;
    toStatus: ProjectSprintBoardStatus;
    order: number;
    expectedVersion: number;
  },
) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints/${sprintId}/board-move`,
    method: "POST",
    body: input,
    schema: projectSprintSchema,
  });
}

export function removeProjectSprintItem(
  projectId: string,
  sprintId: string,
  input: { itemId: string; expectedVersion: number },
) {
  return apiRequest<ProjectSprint>({
    path: `/projects/${projectId}/sprints/${sprintId}/remove-item`,
    method: "POST",
    body: input,
    headers: {
      "Idempotency-Key": `sprint-remove-item-${createRequestId()}`,
    },
    schema: projectSprintSchema,
  });
}

export function createProject(input: CreateProjectInput) {
  return apiRequest({
    path: "/projects",
    method: "POST",
    body: input,
    headers: {
      "Idempotency-Key": `project-create-${createRequestId()}`,
    },
    schema: createProjectResponseSchema,
  });
}

export function updateProjectDocumentation(
  projectId: string,
  updates: ProjectDocumentationUpdatePayload,
) {
  return apiRequest<ProjectDocumentation>({
    path: `/projects/${projectId}/documentation`,
    method: "PATCH",
    body: updates,
    schema: projectDocumentationSchema,
  });
}

export function createProjectDocumentPage(
  projectId: string,
  input: ProjectDocumentPageCreatePayload,
) {
  return apiRequest<ProjectDocumentPage>({
    path: `/projects/${projectId}/document-pages`,
    method: "POST",
    body: input,
    headers: {
      "Idempotency-Key": `document-page-create-${createRequestId()}`,
    },
    schema: projectDocumentPageSchema,
  });
}

export function updateProjectDocumentPage(
  projectId: string,
  pageId: string,
  input: ProjectDocumentPageUpdatePayload,
) {
  return apiRequest<ProjectDocumentPage>({
    path: `/projects/${projectId}/document-pages/${pageId}`,
    method: "PATCH",
    body: input,
    schema: projectDocumentPageSchema,
  });
}

export function submitProjectDocumentPageReview(
  projectId: string,
  page: ProjectDocumentPage,
) {
  return apiRequest<ProjectDocumentPage>({
    path: `/projects/${projectId}/document-pages/${page.id}/submit-review`,
    method: "POST",
    body: { expectedVersion: page.version },
    schema: projectDocumentPageSchema,
  });
}

export function approveProjectDocumentPage(
  projectId: string,
  page: ProjectDocumentPage,
) {
  return apiRequest<ProjectDocumentPage>({
    path: `/projects/${projectId}/document-pages/${page.id}/approve`,
    method: "POST",
    body: { expectedVersion: page.version },
    headers: {
      "Idempotency-Key": `document-page-approve-${createRequestId()}`,
    },
    schema: projectDocumentPageSchema,
  });
}

export function archiveProjectDocumentPage(
  projectId: string,
  page: ProjectDocumentPage,
) {
  return apiRequest<ProjectDocumentPage>({
    path: `/projects/${projectId}/document-pages/${page.id}/archive`,
    method: "POST",
    body: { expectedVersion: page.version },
    schema: projectDocumentPageSchema,
  });
}

export function reorderProjectDocumentPages(
  projectId: string,
  items: Array<{ id: string; sortOrder: number }>,
) {
  return apiRequest({
    path: `/projects/${projectId}/document-pages/reorder`,
    method: "POST",
    body: { items },
    headers: {
      "Idempotency-Key": `document-page-reorder-${createRequestId()}`,
    },
    schema: projectDocumentPageListResponseSchema,
  });
}

export function updateProjectRoadmap(
  projectId: string,
  updates: ProjectRoadmapUpdatePayload,
) {
  return apiRequest<ProjectRoadmap>({
    path: `/projects/${projectId}/roadmap`,
    method: "PATCH",
    body: updates,
    schema: projectRoadmapSchema,
  });
}

export type {
  ProjectBacklogImportCommitResponse,
  ProjectBacklogImportPreviewResponse,
  ProjectBacklogItem,
  ProjectBacklogListResponse,
  ProjectActivityResponse,
  ProjectActivityEventType,
  ProjectActivityResourceKind,
  ProjectMembership,
  ProjectMembershipRole,
  ProjectMembershipStatus,
  ProjectTeamResponse,
  ProjectSprint,
  ProjectSprintBoardStatus,
  ProjectDocumentPageCreatePayload,
  ProjectDocumentPageUpdatePayload,
  ProjectContextSnapshot,
  ProjectDocumentImportCommitResponse,
  ProjectDocumentImportPreviewResponse,
  ProjectDocumentationPromptResponse,
  ProjectDocumentationUpdatePayload,
  ProjectRoadmapImportPreviewResponse,
  ProjectRoadmapPromptResponse,
  ProjectRoadmapUpdatePayload,
  VersionedProjectRoadmap,
};
