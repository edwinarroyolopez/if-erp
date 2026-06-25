"use client";

import { useQuery } from "@tanstack/react-query";
import { mediaBatchKeys } from "@/lib/react-query/query-keys";
import { fetchMediaBatches } from "./media-batches.service";

export function useMediaBatches(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: mediaBatchKeys.list(organizationId),
    queryFn: ({ signal }) => fetchMediaBatches(signal),
    enabled,
  });
}
