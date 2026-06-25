"use client";

import { useQuery } from "@tanstack/react-query";
import { opportunityKeys } from "@/lib/react-query/query-keys";
import { fetchOpportunities } from "./opportunities.service";

export function useOpportunities(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: opportunityKeys.list(organizationId),
    queryFn: ({ signal }) => fetchOpportunities(signal),
    enabled,
  });
}
