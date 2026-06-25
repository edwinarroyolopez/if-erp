"use client";

import { useQuery } from "@tanstack/react-query";
import { invoiceRequestKeys } from "@/lib/react-query/query-keys";
import { fetchInvoiceRequests } from "./invoice-requests.service";

export function useInvoiceRequests(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: invoiceRequestKeys.list(organizationId),
    queryFn: ({ signal }) => fetchInvoiceRequests(signal),
    enabled,
  });
}
