import { apiRequest } from "@/services/api/api-client";
import { opportunityListResponseSchema } from "@/services/api/api-contracts";

export function fetchOpportunities(signal?: AbortSignal) {
  return apiRequest({
    path: "/opportunities",
    schema: opportunityListResponseSchema,
    signal,
  });
}
