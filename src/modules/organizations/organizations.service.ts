import { apiRequest } from "@/services/api/api-client";
import {
  organizationActivateResponseSchema,
  organizationBootstrapResponseSchema,
  organizationListResponseSchema,
} from "@/services/api/api-contracts";

export function fetchAccessibleOrganizations() {
  return apiRequest({
    path: "/organizations/me",
    schema: organizationListResponseSchema,
  });
}

export function bootstrapOrganization(input: { key: string; name: string }) {
  return apiRequest({
    path: "/organizations/bootstrap",
    method: "POST",
    body: input,
    schema: organizationBootstrapResponseSchema,
  });
}

export function activateOrganization(organizationId: string) {
  return apiRequest({
    path: `/organizations/${organizationId}/activate`,
    method: "POST",
    schema: organizationActivateResponseSchema,
  });
}
