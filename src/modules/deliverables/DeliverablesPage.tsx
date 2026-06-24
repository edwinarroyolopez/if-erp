"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { getStatusTone } from "@/lib/domain/status-tone";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useDeliverables } from "./deliverables.hooks";

export function DeliverablesPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const deliverablesQuery = useDeliverables(organizationId, Boolean(organizationId));
  const deliverables = deliverablesQuery.data?.items ?? [];

  if (deliverablesQuery.isPending) {
    return <DataPageState description="Cargando entregables reales del backend." kind="loading" title="Entregables" />;
  }

  if (deliverablesQuery.error && "statusCode" in deliverablesQuery.error && deliverablesQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de entregables." />;
  }

  if (deliverablesQuery.isError) {
    return <DataPageState description="No pudimos cargar entregables reales desde el backend." kind="error" onRetry={() => void deliverablesQuery.refetch()} title="Entregables" />;
  }

  return (
    <Card>
      <CardHeader description="Listado real de entregables en revision, aprobados y archivados." title="Entregables" />
      <CardBody>
        {deliverables.length === 0 ? (
          <DataPageState description="Todavia no hay entregables en esta organizacion activa." kind="empty" title="Sin entregables" />
        ) : (
          <List>
            {deliverables.map((deliverable) => (
              <ListRow key={deliverable.id}>
                <ListItemContent>
                  <ListItemTitle>{deliverable.name}</ListItemTitle>
                  <ListItemDescription>{deliverable.key}</ListItemDescription>
                </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(deliverable.status)}>{deliverable.status}</Badge>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        )}
      </CardBody>
    </Card>
  );
}
