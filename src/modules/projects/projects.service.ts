import { z } from "zod";
import { apiRequest } from "@/services/api/api-client";
import {
  projectDetailSchema,
  projectDocumentationSchema,
  projectListResponseSchema,
  projectRoadmapSchema,
  type ProjectDetail,
  type ProjectDocumentation,
  type ProjectRoadmap,
} from "@/services/api/api-contracts";

const createProjectResponseSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
  clientId: z.string().min(1).optional(),
  accessRoleIds: z.array(z.string().min(1)).optional(),
});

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

export function createProject(input: { organizationId: string; clientId: string; key: string; name: string }) {
  return apiRequest({
    path: "/projects",
    method: "POST",
    body: input,
    schema: createProjectResponseSchema,
  });
}
