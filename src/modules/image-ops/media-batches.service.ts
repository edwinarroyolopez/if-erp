import { apiRequest } from "@/services/api/api-client";
import { mediaBatchListResponseSchema } from "@/services/api/api-contracts";

export function fetchMediaBatches(signal?: AbortSignal) {
  return apiRequest({
    path: "/media-batches",
    schema: mediaBatchListResponseSchema,
    signal,
  });
}
