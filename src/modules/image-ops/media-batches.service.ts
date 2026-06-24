import { apiRequest } from "@/services/api/api-client";
import { mediaBatchListResponseSchema } from "@/services/api/api-contracts";

export function fetchMediaBatches() {
  return apiRequest({
    path: "/media-batches",
    schema: mediaBatchListResponseSchema,
  });
}
