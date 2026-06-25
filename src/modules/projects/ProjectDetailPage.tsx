"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import {
  List,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
  ListRow,
} from "@/components/lists/list/List";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import type { BadgeTone } from "@/components/ui/badge";
import type { ProjectReadiness } from "@/services/api/api-contracts";
import { useProject, useProjectReadiness } from "./projects.hooks";

const readinessLabels: Record<ProjectReadiness["status"], string> = {
  EMPTY: "Sin preparar",
  DOCUMENTING: "Documentando",
  DOCUMENTED: "Documentado",
  ROADMAP_READY: "Roadmap listo",
  BACKLOG_READY: "Backlog listo",
  READY_TO_START: "Listo para iniciar",
};

const hubNavigation = [
  {
    label: "Resumen",
    description: "Estado operativo y preparacion del proyecto.",
    href: (id: string) => `/projects/${id}`,
    state: "Activo",
  },
  {
    label: "Documentación",
    description: "Paginas documentales reales, versionadas y persistidas.",
    href: (id: string) => `/projects/${id}/documentation`,
    state: "Activo",
  },
  {
    label: "Roadmap",
    description:
      "Roadmap versionado activo con visual dinamico desde backend.",
    href: (id: string) => `/projects/${id}/roadmap`,
    state: "Activo",
  },
  {
    label: "Backlog",
    description:
      "Backlog real persistido desde roadmap activo y listo para sprint.",
    href: (id: string) => `/projects/${id}/backlog`,
    state: "Activo",
  },
  {
    label: "Scrum",
    description:
      "Sprints y board reales conectados a backlog READY.",
    href: (id: string) => `/projects/${id}/scrum`,
    state: "Activo",
  },
  {
    label: "Equipo",
    description: "Equipo operativo y capacidad real para readiness final.",
    href: (id: string) => `/projects/${id}/team`,
    state: "Activo",
  },
  {
    label: "Conexiones",
    description: "Ruta de contexto reservada para integraciones del proyecto.",
    href: (id: string) => `/projects/${id}/integrations`,
    state: "Loop futuro",
  },
  {
    label: "Actividad",
    description: "Timeline auditado real para trazabilidad visible.",
    href: (id: string) => `/projects/${id}/activity`,
    state: "Activo",
  },
  {
    label: "Configuración",
    description: "Ruta de contexto reservada para parametros del proyecto.",
    href: (id: string) => `/projects/${id}/settings`,
    state: "Loop futuro",
  },
] as const;

export function ProjectDetailPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const project = projectQuery.data;
  const readinessQuery = useProjectReadiness(projectId, Boolean(project));
  const readiness = readinessQuery.data;

  if (projectQuery.isPending) {
    return (
      <DataPageState
        description="Cargando detalle real del proyecto."
        kind="loading"
        title="Proyecto"
      />
    );
  }

  if (
    projectQuery.error &&
    "statusCode" in projectQuery.error &&
    projectQuery.error.statusCode === 403
  ) {
    return (
      <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de este proyecto." />
    );
  }

  if (projectQuery.isError || !project) {
    return (
      <DataPageState
        description={getReasonCodeCopy(
          projectQuery.error,
          "No pudimos cargar el detalle real del proyecto.",
        )}
        kind="error"
        onRetry={() => void projectQuery.refetch()}
        title="Proyecto"
      />
    );
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <Card>
        <CardHeader
          action={
            <Button
              onClick={() => void router.push("/projects")}
              variant="secondary"
            >
              Volver a proyectos
            </Button>
          }
          description={
            project.description ??
            "Hub operativo real del Project Operating System para este proyecto."
          }
          title={`${project.key} · ${project.name}`}
        />
        <CardBody>
          <div style={{ display: "grid", gap: "16px" }}>
            <section
              aria-labelledby="project-summary-heading"
              style={{ display: "grid", gap: "12px" }}
            >
              <h2 id="project-summary-heading" style={{ margin: 0 }}>
                Resumen
              </h2>
              <div
                style={{
                  display: "grid",
                  gap: "10px",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                }}
              >
                <SummaryItem label="Key" value={project.key} />
                <SummaryItem
                  label="Tipo"
                  value={
                    project.projectKind === "INTERNAL" ? "Interno" : "Cliente"
                  }
                />
                <SummaryItem
                  label="Cliente"
                  value={
                    project.projectKind === "CLIENT"
                      ? (project.clientId ?? "Sin cliente asignado")
                      : "No aplica"
                  }
                />
                <SummaryItem
                  label="Inicio"
                  value={project.startDate ?? "Sin fecha"}
                />
                <SummaryItem
                  label="Objetivo fecha"
                  value={project.targetDate ?? "Sin fecha"}
                />
                <SummaryItem
                  label="Actualizado"
                  value={
                    project.updatedAt
                      ? new Date(project.updatedAt).toLocaleDateString("es")
                      : "Sin registro"
                  }
                />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <Badge tone={getStatusTone(project.status)}>
                  Estado {project.status}
                </Badge>
                <Badge tone={getStatusTone(project.health)}>
                  Salud {project.health}
                </Badge>
                {readiness ? (
                  <Badge tone={getReadinessTone(readiness.status)}>
                    Preparación {readinessLabels[readiness.status]}
                  </Badge>
                ) : null}
              </div>
              {project.objective ? (
                <p style={{ margin: 0 }}>
                  <strong>Objetivo:</strong> {project.objective}
                </p>
              ) : null}
              {project.healthReason ? (
                <p style={{ margin: 0 }}>
                  <strong>Razon de salud:</strong> {project.healthReason}
                </p>
              ) : null}
            </section>

            <section
              aria-labelledby="project-readiness-heading"
              style={{ display: "grid", gap: "12px" }}
            >
              <h2 id="project-readiness-heading" style={{ margin: 0 }}>
                Preparación
              </h2>
              {readiness ? (
                <div style={{ display: "grid", gap: "12px" }}>
                  <div style={{ display: "grid", gap: "6px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <strong>{readinessLabels[readiness.status]}</strong>
                      <span>{readiness.progress}%</span>
                    </div>
                    <div
                      aria-label="Progreso de preparación"
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={readiness.progress}
                      role="progressbar"
                      style={{
                        background: "var(--ds-border)",
                        borderRadius: "999px",
                        height: "8px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          background: "var(--ds-primary)",
                          height: "100%",
                          width: `${readiness.progress}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gap: "10px",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(240px, 1fr))",
                    }}
                  >
                    <ReadinessList
                      emptyText="Aun no hay señales completas."
                      items={readiness.completedSignals}
                      title="Señales completadas"
                    />
                    <ReadinessList
                      emptyText="No hay bloqueos activos."
                      items={readiness.blockingReasons}
                      title="Bloqueos"
                    />
                  </div>
                  {readiness.nextRecommendedAction ? (
                    <p style={{ margin: 0 }}>
                      <strong>Próximo paso:</strong>{" "}
                      {readiness.nextRecommendedAction.message}
                    </p>
                  ) : (
                    <p style={{ margin: 0 }}>
                      <strong>Próximo paso:</strong> Proyecto listo para iniciar
                      construcción.
                    </p>
                  )}
                </div>
              ) : readinessQuery.isPending ? (
                <p>Calculando preparación...</p>
              ) : (
                <p>
                  No pudimos calcular preparación. Reintenta cargar el proyecto.
                </p>
              )}
            </section>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          description="Navegación local del proyecto; no agrega secciones al sidebar global."
          title="Navegación del proyecto"
        />
        <CardBody>
          <nav aria-label="Navegación interna del proyecto">
            <List>
              {hubNavigation.map((item) => (
                <ListRow key={item.label}>
                  <ListItemContent>
                    <ListItemTitle>
                      <Link href={item.href(project.id)}>{item.label}</Link>
                    </ListItemTitle>
                    <ListItemDescription>
                      {item.description}
                    </ListItemDescription>
                  </ListItemContent>
                  <Badge
                    tone={
                      item.state === "Activo" ? "info" : "neutral"
                    }
                  >
                    {item.state}
                  </Badge>
                </ListRow>
              ))}
            </List>
          </nav>
        </CardBody>
      </Card>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <p style={{ margin: 0 }}>
      <span>{label}</span>
      <br />
      <strong>{value}</strong>
    </p>
  );
}

function ReadinessList({
  emptyText,
  items,
  title,
}: {
  emptyText: string;
  items: Array<{ code: string; message: string }>;
  title: string;
}) {
  return (
    <div>
      <strong>{title}</strong>
      {items.length === 0 ? (
        <p>{emptyText}</p>
      ) : (
        <List>
          {items.map((item) => (
            <ListRow key={item.code}>
              <ListItemContent>
                <ListItemTitle>{item.code}</ListItemTitle>
                <ListItemDescription>{item.message}</ListItemDescription>
              </ListItemContent>
            </ListRow>
          ))}
        </List>
      )}
    </div>
  );
}

function getReadinessTone(status: ProjectReadiness["status"]): BadgeTone {
  if (status === "EMPTY") {
    return "neutral";
  }
  if (status === "READY_TO_START") {
    return "success";
  }
  return "info";
}
