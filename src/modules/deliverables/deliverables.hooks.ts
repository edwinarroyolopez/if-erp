"use client";

import { useQuery } from "@tanstack/react-query";
import { deliverableKeys } from "@/lib/react-query/query-keys";
import { fetchDeliverables } from "./deliverables.service";

export function useDeliverables(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: deliverableKeys.list(organizationId),
    queryFn: ({ signal }) => fetchDeliverables(signal),
    enabled,
  });
}
