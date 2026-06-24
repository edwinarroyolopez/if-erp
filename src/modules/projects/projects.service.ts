import { z } from "zod";
import { apiRequest } from "@/services/api/api-client";
import { projectListResponseSchema } from "@/services/api/api-contracts";

const createProjectResponseSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
});

export function fetchProjects() {
  return apiRequest({
    path: "/projects",
    schema: projectListResponseSchema,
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
