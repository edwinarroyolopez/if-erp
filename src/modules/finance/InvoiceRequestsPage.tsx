"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { getStatusTone } from "@/lib/domain/status-tone";
import { formatMinorUnits } from "@/lib/formatters/money";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useInvoiceRequests } from "./invoice-requests.hooks";

export function InvoiceRequestsPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const invoiceRequestsQuery = useInvoiceRequests(organizationId, Boolean(organizationId));
  const invoiceRequests = invoiceRequestsQuery.data?.items ?? [];

  if (invoiceRequestsQuery.isPending) {
    return <DataPageState description="Cargando solicitudes reales de factura." kind="loading" title="Solicitudes de factura" />;
  }

  if (invoiceRequestsQuery.error && "statusCode" in invoiceRequestsQuery.error && invoiceRequestsQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de solicitudes de factura." />;
  }

  if (invoiceRequestsQuery.isError) {
    return <DataPageState description="No pudimos cargar solicitudes reales desde el backend." kind="error" onRetry={() => void invoiceRequestsQuery.refetch()} title="Solicitudes de factura" />;
  }

  return (
    <Card>
      <CardHeader description="Listado real con montos en minor units y moneda consistente." title="Solicitudes de factura" />
      <CardBody>
        {invoiceRequests.length === 0 ? (
          <DataPageState description="Todavia no hay solicitudes de factura en esta organizacion activa." kind="empty" title="Sin solicitudes" />
        ) : (
          <List>
            {invoiceRequests.map((invoiceRequest) => (
              <ListRow key={invoiceRequest.id}>
                <ListItemContent>
                  <ListItemTitle>{invoiceRequest.key}</ListItemTitle>
                  <ListItemDescription>{formatMinorUnits(invoiceRequest.amountCents, invoiceRequest.currency)}</ListItemDescription>
                </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(invoiceRequest.status)}>{invoiceRequest.status}</Badge>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        )}
      </CardBody>
    </Card>
  );
}
