import { apiRequest } from "@/services/api/api-client";
import { createRequestId } from "@/services/api/request-id";
import {
  projectDetailSchema,
  projectDocumentationSchema,
  projectListResponseSchema,
  projectReadinessSchema,
  projectRoadmapSchema,
  type ProjectDetail,
  type ProjectDocumentation,
  type ProjectDocumentationUpdatePayload,
  type ProjectKind,
  type ProjectReadiness,
  type ProjectRoadmap,
  type ProjectRoadmapUpdatePayload,
} from "@/services/api/api-contracts";

const createProjectResponseSchema = projectDetailSchema;

export type CreateProjectInput = {
  organizationId: string;
  projectKind: ProjectKind;
  clientId?: string;
  key: string;
  name: string;
  description?: string;
  objective?: string;
  ownerUserId?: string;
  startDate?: string;
  targetDate?: string;
  accessRoleIds?: string[];
};

export function fetchProjects() {
  return apiRequest({
    path: "/projects",
    schema: projectListResponseSchema,
  });
}

export function fetchProject(projectId: string) {
  return apiRequest<ProjectDetail>({
    path: `/projects/${projectId}`,
    schema: projectDetailSchema,
  });
}

export function fetchProjectReadiness(projectId: string) {
  return apiRequest<ProjectReadiness>({
    path: `/projects/${projectId}/readiness`,
    schema: projectReadinessSchema,
  });
}

export function fetchProjectDocumentation(projectId: string) {
  return apiRequest<ProjectDocumentation>({
    path: `/projects/${projectId}/documentation`,
    schema: projectDocumentationSchema,
  });
}

export function fetchProjectRoadmap(projectId: string) {
  return apiRequest<ProjectRoadmap>({
    path: `/projects/${projectId}/roadmap`,
    schema: projectRoadmapSchema,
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

export function updateProjectRoadmap(projectId: string, updates: ProjectRoadmapUpdatePayload) {
  return apiRequest<ProjectRoadmap>({
    path: `/projects/${projectId}/roadmap`,
    method: "PATCH",
    body: updates,
    schema: projectRoadmapSchema,
  });
}

export type { ProjectDocumentationUpdatePayload, ProjectRoadmapUpdatePayload };
