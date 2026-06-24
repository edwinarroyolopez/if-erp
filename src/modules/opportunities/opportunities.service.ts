import { apiRequest } from "@/services/api/api-client";
import { opportunityListResponseSchema } from "@/services/api/api-contracts";

export function fetchOpportunities() {
  return apiRequest({
    path: "/opportunities",
    schema: opportunityListResponseSchema,
  });
}
