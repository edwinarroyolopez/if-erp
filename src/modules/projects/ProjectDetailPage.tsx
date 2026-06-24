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
import { useProject } from "./projects.hooks";

export function ProjectDetailPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const project = projectQuery.data;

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
              Cliente: <strong>{project.clientId}</strong>
            </p>
            <p>
              Estado de vida: <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
            </p>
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
