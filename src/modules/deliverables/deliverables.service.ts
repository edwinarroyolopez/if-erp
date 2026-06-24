import { apiRequest } from "@/services/api/api-client";
import { deliverableListResponseSchema } from "@/services/api/api-contracts";

export function fetchDeliverables() {
  return apiRequest({
    path: "/deliverables",
    schema: deliverableListResponseSchema,
  });
}
