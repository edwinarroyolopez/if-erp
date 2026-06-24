"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { useProject, useProjectReadiness } from "./projects.hooks";

export function ProjectDetailPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const project = projectQuery.data;
  const readinessQuery = useProjectReadiness(projectId, Boolean(project));
  const readiness = readinessQuery.data;

  if (projectQuery.isPending) {
    return <DataPageState description="Cargando detalle real del proyecto." kind="loading" title="Proyecto" />;
  }

  if (projectQuery.error && "statusCode" in projectQuery.error && projectQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de este proyecto." />;
  }

  if (projectQuery.isError || !project) {
    return <DataPageState description={getReasonCodeCopy(projectQuery.error, "No pudimos cargar el detalle real del proyecto.")} kind="error" onRetry={() => void projectQuery.refetch()} title="Proyecto" />;
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <Card>
        <CardHeader
          action={
            <Button onClick={() => void router.push("/projects")} variant="secondary">
              Volver a proyectos
            </Button>
          }
          description="Pagina operativa inicial del Project Operating System."
          title={`${project.key} · ${project.name}`}
        />
        <CardBody>
          <div style={{ display: "grid", gap: "10px" }}>
            <p>
              ID: <strong>{project.id}</strong>
            </p>
            <p>
              Tipo: <strong>{project.projectKind === "INTERNAL" ? "Interno" : "Cliente"}</strong>
            </p>
            {project.projectKind === "CLIENT" ? (
              <p>
                Cliente: <strong>{project.clientId ?? "Sin cliente asignado"}</strong>
              </p>
            ) : null}
            {project.description ? <p>Descripcion: <strong>{project.description}</strong></p> : null}
            {project.objective ? <p>Objetivo: <strong>{project.objective}</strong></p> : null}
            <p>
              Estado de vida: <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
            </p>
            <p>
              Salud: <Badge tone={getStatusTone(project.health)}>{project.health}</Badge>
            </p>
            {project.healthReason ? <p>Razon de salud: <strong>{project.healthReason}</strong></p> : null}
            <p>
              Preparacion:{" "}
              {readiness ? (
                <Badge tone={readiness.level === "EMPTY" ? "neutral" : "info"}>{readiness.level}</Badge>
              ) : readinessQuery.isPending ? (
                <strong>Calculando...</strong>
              ) : (
                <strong>No disponible</strong>
              )}
            </p>
            {readiness?.blockingReasons.length ? (
              <div>
                <strong>Bloqueos</strong>
                <List>
                  {readiness.blockingReasons.map((reason) => (
                    <ListRow key={reason.code}>
                      <ListItemContent>
                        <ListItemTitle>{reason.code}</ListItemTitle>
                        <ListItemDescription>{reason.message}</ListItemDescription>
                      </ListItemContent>
                    </ListRow>
                  ))}
                </List>
              </div>
            ) : null}
            {project.startDate || project.targetDate ? (
              <p>
                Fechas: <strong>{project.startDate ?? "sin inicio"} → {project.targetDate ?? "sin objetivo"}</strong>
              </p>
            ) : null}
            <p>
              Roles de acceso asociados: <strong>{project.accessRoleIds.length}</strong>
            </p>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Navegacion del proyecto" />
        <CardBody>
          <List>
            <ListRow>
              <ListItemContent>
                <ListItemTitle>
                  <Link href={`/missions?projectId=${project.id}`}>Misiones</Link>
                </ListItemTitle>
                <ListItemDescription>Ruta de ejecucion conectada y filtrada por proyecto.</ListItemDescription>
              </ListItemContent>
            </ListRow>
            <ListRow>
              <ListItemContent>
                <ListItemTitle>
                  <Link href={`/projects/${project.id}/documentation`}>Documentacion</Link>
                </ListItemTitle>
                <ListItemDescription>Superficie de documentación preparada para contrato real.</ListItemDescription>
              </ListItemContent>
            </ListRow>
            <ListRow>
              <ListItemContent>
                <ListItemTitle>
                  <Link href={`/projects/${project.id}/roadmap`}>Roadmap</Link>
                </ListItemTitle>
                <ListItemDescription>Superficie de roadmap preparada para contrato real.</ListItemDescription>
              </ListItemContent>
            </ListRow>
          </List>
        </CardBody>
      </Card>
    </div>
  );
}
