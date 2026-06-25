import { z } from "zod";
import { apiRequest } from "@/services/api/api-client";
import { clientListResponseSchema } from "@/services/api/api-contracts";

const createClientResponseSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
});

export function fetchClients(signal?: AbortSignal) {
  return apiRequest({
    path: "/clients",
    schema: clientListResponseSchema,
    signal,
  });
}

export function createClient(input: { organizationId: string; key: string; name: string }) {
  return apiRequest({
    path: "/clients",
    method: "POST",
    body: input,
    schema: createClientResponseSchema,
  });
}
