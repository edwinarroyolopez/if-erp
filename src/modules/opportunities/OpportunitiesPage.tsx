"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { getStatusTone } from "@/lib/domain/status-tone";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useOpportunities } from "./opportunities.hooks";

export function OpportunitiesPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const opportunitiesQuery = useOpportunities(organizationId, Boolean(organizationId));
  const opportunities = opportunitiesQuery.data?.items ?? [];

  if (opportunitiesQuery.isPending) {
    return <DataPageState description="Cargando oportunidades reales del pipeline comercial." kind="loading" title="Oportunidades" />;
  }

  if (opportunitiesQuery.error && "statusCode" in opportunitiesQuery.error && opportunitiesQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de oportunidades." />;
  }

  if (opportunitiesQuery.isError) {
    return <DataPageState description="No pudimos cargar oportunidades reales desde el backend." kind="error" onRetry={() => void opportunitiesQuery.refetch()} title="Oportunidades" />;
  }

  return (
    <Card>
      <CardHeader description="Listado comercial real conectado al contrato de ventas." title="Oportunidades" />
      <CardBody>
        {opportunities.length === 0 ? (
          <DataPageState description="Todavia no hay oportunidades activas para esta organizacion." kind="empty" title="Sin oportunidades" />
        ) : (
          <List>
            {opportunities.map((opportunity) => (
              <ListRow key={opportunity.id}>
                <ListItemContent>
                  <ListItemTitle>{opportunity.name}</ListItemTitle>
                  <ListItemDescription>{opportunity.projectId ? `Project ${opportunity.projectId}` : `Client ${opportunity.clientId}`}</ListItemDescription>
                </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(opportunity.status)}>{opportunity.status}</Badge>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        )}
      </CardBody>
    </Card>
  );
}
