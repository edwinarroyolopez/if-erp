import { apiRequest } from "@/services/api/api-client";
import { invoiceRequestListResponseSchema } from "@/services/api/api-contracts";

export function fetchInvoiceRequests() {
  return apiRequest({
    path: "/invoice-requests",
    schema: invoiceRequestListResponseSchema,
  });
}
