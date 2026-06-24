"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { Badge } from "@/components/ui/badge";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { getStatusTone } from "@/lib/domain/status-tone";
import { useProject, useProjectDocumentation, useProjectRoadmap } from "./projects.hooks";
import type { ProjectDocumentation, ProjectRoadmap } from "@/services/api/api-contracts";

type SurfaceKey = "documentation" | "roadmap";

const surfaceMetadata: Record<
  SurfaceKey,
  {
    title: string;
    contractFile: string;
    readiness: string;
    notes: string;
  }
> = {
  documentation: {
    title: "Documentacion",
    contractFile: "ai/contracts/inflight-project-documentation-v1.schema.json",
    readiness: "Endpoint activo con persistencia real.",
    notes: "Documento base vinculado por proyecto, editable en etapas futuras del OS.",
  },
  roadmap: {
    title: "Roadmap",
    contractFile: "ai/contracts/inflight-project-roadmap-v1.schema.json",
    readiness: "Endpoint activo con persistencia real.",
    notes: "Plan base por proyecto con hitos guardados y versionados para el circuito operativo.",
  },
};

export function ProjectSurfacePlaceholderPage({ projectId, surface }: { projectId: string; surface: SurfaceKey }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const project = projectQuery.data;
  const meta = surfaceMetadata[surface];
  const documentationQuery = useProjectDocumentation(
    projectId,
    surface === "documentation",
  );
  const roadmapQuery = useProjectRoadmap(projectId, surface === "roadmap");
  const surfaceQuery = surface === "documentation" ? documentationQuery : roadmapQuery;
  const documentation =
    surface === "documentation"
      ? (surfaceQuery.data as ProjectDocumentation | undefined)
      : undefined;
  const roadmap =
    surface === "roadmap"
      ? (surfaceQuery.data as ProjectRoadmap | undefined)
      : undefined;

  if (projectQuery.isPending) {
    return <DataPageState description="Cargando detalle real del proyecto para contexto de superficie." kind="loading" title={meta.title} />;
  }

  if (projectQuery.error && "statusCode" in projectQuery.error && projectQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de este proyecto." />;
  }

  if (projectQuery.isError || !project) {
    return <DataPageState description={getReasonCodeCopy(projectQuery.error, "No pudimos cargar el contexto real del proyecto.")} kind="error" onRetry={() => void projectQuery.refetch()} title={meta.title} />;
  }

  if (surfaceQuery.isPending) {
    return <DataPageState description="Cargando contenido operativo del proyecto." kind="loading" title={meta.title} />;
  }

  if (surfaceQuery.error && "statusCode" in surfaceQuery.error && surfaceQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="No tienes permisos para leer este recurso de superficie." />;
  }

  if (surfaceQuery.isError || (!documentation && !roadmap)) {
    return <DataPageState description={getReasonCodeCopy(surfaceQuery.error, "No pudimos cargar contenido persistente de esta superficie.")} kind="error" onRetry={() => void surfaceQuery.refetch()} title={meta.title} />;
  }

  const roadmapItems = surface === "roadmap" ? roadmap?.items ?? [] : [];
  const completedChecklistItems =
    surface === "documentation"
      ? (documentation?.checklist.filter((item) => item.completed).length ?? 0)
      : 0;
  const totalChecklistItems =
    surface === "documentation" ? (documentation?.checklist.length ?? 0) : 0;

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <Card>
        <CardHeader
          action={
            <Button onClick={() => void router.push(`/projects/${project.id}`)} variant="secondary">
              Volver al proyecto
            </Button>
          }
          description={`Superficie de ${meta.title.toLowerCase()} dentro del Project OS.`}
          title={`${meta.title} · ${project.key} · ${project.name}`}
        />
        <CardBody>
          <div style={{ display: "grid", gap: "10px" }}>
            <p>
              Cliente: <strong>{project.clientId}</strong>
            </p>
            <p>
              Estado de proyecto: <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
            </p>
            {surface === "documentation" ? (
              <p>
                Estado del documento: <Badge tone={getStatusTone(documentation?.status ?? "DRAFT")}>{documentation?.status}</Badge>
              </p>
            ) : null}
            {surface === "roadmap" ? (
              <p>
                Estado del roadmap: <Badge tone={getStatusTone(roadmap?.status ?? "DRAFT")}>{roadmap?.status}</Badge>
              </p>
            ) : null}
          </div>

          <InlineFeedback tone="success" title="Estado de superficie" description={meta.readiness} />

          <div style={{ marginTop: "12px" }}>
            <List>
              <ListRow>
                <ListItemContent>
                  <ListItemTitle>Contrato esperado</ListItemTitle>
                  <ListItemDescription>{meta.contractFile}</ListItemDescription>
                </ListItemContent>
              </ListRow>
              <ListRow>
                <ListItemContent>
                  <ListItemTitle>Notas</ListItemTitle>
                  <ListItemDescription>{meta.notes}</ListItemDescription>
                </ListItemContent>
              </ListRow>
              <ListRow>
                <ListItemContent>
                  <ListItemTitle>Version</ListItemTitle>
                  <ListItemDescription>v{surface === "documentation" ? documentation?.version : roadmap?.version}</ListItemDescription>
                </ListItemContent>
              </ListRow>
            </List>
          </div>
        </CardBody>
      </Card>

      {surface === "documentation" ? (
        <Card>
          <CardHeader title="Documentacion" />
          <CardBody>
            <p>
              <strong>Resumen</strong>: {documentation?.summary ?? "Sin resumen cargado."}
            </p>
            <p>
              <strong>Pagina</strong>: {documentation?.slug} · {documentation?.parentPageId ? "subpagina" : "raiz"}
            </p>
            <p>
              <strong>Checklist</strong>: {completedChecklistItems}/{totalChecklistItems} completado(s)
            </p>

            <div style={{ marginTop: "12px" }}>
              <List>
                {documentation?.checklist.map((item) => (
                  <ListRow key={item.id}>
                    <ListItemContent>
                      <ListItemTitle>{item.text}</ListItemTitle>
                      <ListItemDescription>
                        {item.required ? "Requerido" : "Opcional"} · {item.completed ? "Completado" : "Pendiente"}
                      </ListItemDescription>
                    </ListItemContent>
                    <ListItemMeta>
                      <Badge tone={item.completed ? "success" : "neutral"}>{item.completed ? "OK" : "PENDIENTE"}</Badge>
                    </ListItemMeta>
                  </ListRow>
                ))}
              </List>
            </div>
          </CardBody>
        </Card>
      ) : null}

      {surface === "roadmap" ? (
        <Card>
          <CardHeader title="Roadmap" />
          <CardBody>
            <p>
              <strong>Notas</strong>: {roadmap?.notes ?? "Sin notas"}
            </p>
            <p>
              <strong>Horizonte</strong>: {roadmap?.horizonMonths ? `${roadmap.horizonMonths} meses` : "Sin horizonte definido"}
            </p>

            <div style={{ marginTop: "12px" }}>
              <List>
                {roadmapItems.length === 0 ? (
                  <ListRow>
                    <ListItemContent>
                      <ListItemTitle>Sin hitos activos</ListItemTitle>
                      <ListItemDescription>La agenda base se mantendra disponible para edicion futura.</ListItemDescription>
                    </ListItemContent>
                  </ListRow>
                ) : (
                  roadmapItems.map((item) => (
                    <ListRow key={item.id}>
                      <ListItemContent>
                        <ListItemTitle>{item.title}</ListItemTitle>
                        <ListItemDescription>{`${item.startDate} → ${item.endDate}`}</ListItemDescription>
                        <ListItemDescription>{item.deliveryRisk ? `Riesgo: ${item.deliveryRisk}` : "Riesgo no especificado"}</ListItemDescription>
                      </ListItemContent>
                      <ListItemMeta>
                        <Badge tone={getStatusTone(item.status)}>{item.status}</Badge>
                      </ListItemMeta>
                    </ListRow>
                  ))
                )}
              </List>
            </div>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}
