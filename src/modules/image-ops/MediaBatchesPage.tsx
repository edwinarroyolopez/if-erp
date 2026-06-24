"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { getStatusTone } from "@/lib/domain/status-tone";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useMediaBatches } from "./media-batches.hooks";

export function MediaBatchesPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const mediaBatchesQuery = useMediaBatches(organizationId, Boolean(organizationId));
  const mediaBatches = mediaBatchesQuery.data?.items ?? [];

  if (mediaBatchesQuery.isPending) {
    return <DataPageState description="Cargando media batches del flujo de imagen." kind="loading" title="Media batches" />;
  }

  if (mediaBatchesQuery.error && "statusCode" in mediaBatchesQuery.error && mediaBatchesQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de media batches." />;
  }

  if (mediaBatchesQuery.isError) {
    return <DataPageState description="No pudimos cargar media batches reales desde el backend." kind="error" onRetry={() => void mediaBatchesQuery.refetch()} title="Media batches" />;
  }

  return (
    <Card>
      <CardHeader description="Estado real de ingest, espera de sample, procesamiento y QC." title="Media batches" />
      <CardBody>
        {mediaBatches.length === 0 ? (
          <DataPageState description="Todavia no existen media batches en esta organizacion activa." kind="empty" title="Sin media batches" />
        ) : (
          <List>
            {mediaBatches.map((mediaBatch) => (
              <ListRow key={mediaBatch.id}>
                <ListItemContent>
                  <ListItemTitle>{mediaBatch.key}</ListItemTitle>
                  <ListItemDescription>Mission {mediaBatch.missionId}</ListItemDescription>
                </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(mediaBatch.status)}>{mediaBatch.status}</Badge>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        )}
      </CardBody>
    </Card>
  );
}
