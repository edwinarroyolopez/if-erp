"use client";

import { Building2, CalendarDays, Hash, KeyRound, Target, UserRound } from "lucide-react";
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
import styles from "./ProjectDetailPage.module.css";
import type { LucideIcon } from "lucide-react";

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
    href: (id: string) => `/projects/${id}`,
    state: "Activo",
  },
  {
    label: "Documentación",
    href: (id: string) => `/projects/${id}/documentation`,
    state: "Activo",
  },
  {
    label: "Roadmap",
    href: (id: string) => `/projects/${id}/roadmap`,
    state: "Activo",
  },
  {
    label: "Backlog",
    href: (id: string) => `/projects/${id}/backlog`,
    state: "Activo",
  },
  {
    label: "Scrum",
    href: (id: string) => `/projects/${id}/scrum`,
    state: "Activo",
  },
  {
    label: "Equipo",
    href: (id: string) => `/projects/${id}/team`,
    state: "Activo",
  },
  {
    label: "Conexiones",
    href: (id: string) => `/projects/${id}/integrations`,
    state: "Activo",
  },
  {
    label: "Actividad",
    href: (id: string) => `/projects/${id}/activity`,
    state: "Activo",
  },
  {
    label: "Configuración",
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

  const clientLabel =
    project.projectKind === "CLIENT"
      ? compactIdentifier(project.clientId, "Sin cliente")
      : "No aplica";
  const objective = project.objective ? cleanProjectObjective(project.objective) : null;

  return (
    <div className={styles.page}>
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
      </Card>

      <div className={styles.workspace}>
        <aside className={styles.navigationColumn}>
          <Card>
            <CardHeader title="Navegación del proyecto" />
            <CardBody className={styles.navigationBody}>
              <nav aria-label="Navegación interna del proyecto">
                <ul className={styles.navigationList}>
                  {hubNavigation.map((item) => {
                    const isCurrent = item.label === "Resumen";

                    return (
                      <li key={item.label}>
                        <Link
                          aria-current={isCurrent ? "page" : undefined}
                          className={styles.navigationLink}
                          href={item.href(project.id)}
                        >
                          <span>{item.label}</span>
                          <Badge
                            className={styles.navigationBadge}
                            tone={
                              item.state === "Activo" ? "info" : "neutral"
                            }
                          >
                            {item.state}
                          </Badge>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </CardBody>
          </Card>
        </aside>

        <main className={styles.contentColumn}>
          <Card>
            <CardHeader
              description="Estado operativo y preparación del proyecto."
              title="Resumen"
            />
            <CardBody>
              <section
                aria-labelledby="project-summary-heading"
                className={styles.section}
              >
                <h2 className={styles.visuallyHidden} id="project-summary-heading">
                  Resumen
                </h2>
                {objective ? (
                  <div className={styles.objectiveCard}>
                    <div className={styles.objectiveIcon}>
                      <Target aria-hidden="true" size={20} strokeWidth={1.8} />
                    </div>
                    <div className={styles.objectiveCopy}>
                      <span className={styles.objectiveEyebrow}>Objetivo</span>
                      <p>{objective}</p>
                    </div>
                  </div>
                ) : null}
                <div className={styles.summaryGrid}>
                  <SummaryItem icon={KeyRound} label="Key" value={project.key} />
                  <SummaryItem
                    icon={Building2}
                    label="Tipo"
                    value={
                      project.projectKind === "INTERNAL" ? "Interno" : "Cliente"
                    }
                  />
                  <SummaryItem
                    icon={UserRound}
                    label="Cliente"
                    title={project.clientId ?? undefined}
                    value={clientLabel}
                  />
                  <SummaryItem
                    icon={CalendarDays}
                    label="Inicio"
                    value={formatDate(project.startDate)}
                  />
                  <SummaryItem
                    icon={Target}
                    label="Objetivo fecha"
                    value={formatDate(project.targetDate)}
                  />
                  <SummaryItem
                    icon={Hash}
                    label="Actualizado"
                    value={formatDate(project.updatedAt, "Sin registro")}
                  />
                </div>
                <div className={styles.badgeCluster}>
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
                {project.healthReason ? (
                  <p className={styles.paragraph}>
                    <strong>Razon de salud:</strong> {project.healthReason}
                  </p>
                ) : null}
              </section>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              description="Señales completadas, bloqueos y próximo paso recomendado."
              title="Preparación"
            />
            <CardBody>
              <section
                aria-labelledby="project-readiness-heading"
                className={styles.section}
              >
                <h2 className={styles.visuallyHidden} id="project-readiness-heading">
                  Preparación
                </h2>
                {readiness ? (
                  <div className={styles.section}>
                    <div className={styles.progressGroup}>
                      <div className={styles.progressHeader}>
                        <strong>{readinessLabels[readiness.status]}</strong>
                        <span>{readiness.progress}%</span>
                      </div>
                      <div
                        aria-label="Progreso de preparación"
                        aria-valuemax={100}
                        aria-valuemin={0}
                        aria-valuenow={readiness.progress}
                        className={styles.progressTrack}
                        role="progressbar"
                      >
                        <div
                          className={styles.progressBar}
                          style={{ width: `${readiness.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className={styles.readinessGrid}>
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
                      <p className={styles.paragraph}>
                        <strong>Próximo paso:</strong>{" "}
                        {readiness.nextRecommendedAction.message}
                      </p>
                    ) : (
                      <p className={styles.paragraph}>
                        <strong>Próximo paso:</strong> Proyecto listo para iniciar
                        construcción.
                      </p>
                    )}
                  </div>
                ) : readinessQuery.isPending ? (
                  <p className={styles.paragraph}>Calculando preparación...</p>
                ) : (
                  <p className={styles.paragraph}>
                    No pudimos calcular preparación. Reintenta cargar el proyecto.
                  </p>
                )}
              </section>
            </CardBody>
          </Card>
        </main>
      </div>
    </div>
  );
}

function SummaryItem({
  icon: Icon,
  label,
  title,
  value,
}: {
  icon: LucideIcon;
  label: string;
  title?: string;
  value: string;
}) {
  return (
    <div className={styles.summaryItem} title={title}>
      <div className={styles.summaryIcon}>
        <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
      </div>
      <div className={styles.summaryCopy}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function compactIdentifier(value: string | null | undefined, fallback: string) {
  if (!value) {
    return fallback;
  }

  return value.slice(0, 8);
}

function cleanProjectObjective(value: string) {
  return value
    .replace(/^---$/gm, "")
    .replace(/#{1,6}\s*/g, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDate(value: string | null | undefined, fallback = "Sin fecha") {
  if (!value) {
    return fallback;
  }

  const [datePart] = value.split("T");
  const normalizedDate = /^\d{4}-\d{2}-\d{2}$/.test(datePart)
    ? `${datePart}T12:00:00`
    : value;
  const date = new Date(normalizedDate);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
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
