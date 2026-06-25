import { apiRequest } from "@/services/api/api-client";
import { deliverableListResponseSchema } from "@/services/api/api-contracts";

export function fetchDeliverables(signal?: AbortSignal) {
  return apiRequest({
    path: "/deliverables",
    schema: deliverableListResponseSchema,
    signal,
  });
}
