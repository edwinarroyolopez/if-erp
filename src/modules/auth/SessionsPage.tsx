"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { List, ListItemActions, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { getStatusTone } from "@/lib/domain/status-tone";
import { useAuthMe, useAuthSessions, useLogoutAllMutation, useRevokeSessionMutation } from "./auth.hooks";

export function SessionsPage() {
  const meQuery = useAuthMe(true);
  const sessionsQuery = useAuthSessions(true);
  const revokeSessionMutation = useRevokeSessionMutation();
  const logoutAllMutation = useLogoutAllMutation();
  const currentSessionId = meQuery.data?.session.sessionId;
  const sessions = sessionsQuery.data?.items ?? [];

  if (sessionsQuery.isPending) {
    return <DataPageState description="Cargando sesiones activas del usuario." kind="loading" title="Sesiones" />;
  }

  if (sessionsQuery.isError) {
    return <DataPageState description="No pudimos cargar sesiones reales del backend." kind="error" onRetry={() => void sessionsQuery.refetch()} title="Sesiones" />;
  }

  return (
    <Card>
      <CardHeader
        action={
          <Button
            disabled={logoutAllMutation.isPending}
            onClick={() => {
              logoutAllMutation.mutate();
            }}
            variant="danger"
          >
            Cerrar todas
          </Button>
        }
        description="Revoca sesiones actuales y secundarias con contratos reales del backend."
        title="Sesiones"
      />
      <CardBody>
        {sessions.length === 0 ? (
          <DataPageState description="No hay sesiones activas visibles en este momento." kind="empty" title="Sin sesiones" />
        ) : (
          <List>
            {sessions.map((session) => {
              const isCurrent = session.id === currentSessionId;

              return (
                <ListRow key={session.id}>
                  <ListItemContent>
                    <ListItemTitle>{isCurrent ? "Sesion actual" : session.userAgent || "Otra sesion"}</ListItemTitle>
                    <ListItemDescription>{session.expiresAt}</ListItemDescription>
                  </ListItemContent>
                  <ListItemMeta>
                    <Badge tone={getStatusTone(isCurrent ? "ACTIVE" : session.readOnly ? "PENDING" : "READY")}>
                      {isCurrent ? "CURRENT" : session.sessionKind}
                    </Badge>
                  </ListItemMeta>
                  <ListItemActions>
                    {!isCurrent ? (
                      <Button
                        disabled={revokeSessionMutation.isPending}
                        onClick={() => {
                          revokeSessionMutation.mutate(session.id);
                        }}
                        variant="ghost"
                      >
                        Revocar
                      </Button>
                    ) : null}
                  </ListItemActions>
                </ListRow>
              );
            })}
          </List>
        )}
      </CardBody>
    </Card>
  );
}
