"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { isApiError } from "@/services/api/api-error";
import type {
  ProjectActivityEvent,
  ProjectActivityEventType,
  ProjectActivityResourceKind,
} from "@/services/api/api-contracts";
import { useProject, useProjectActivity } from "../projects.hooks";
import type { ProjectActivityFilters } from "../projects.service";
import styles from "./ProjectActivityPage.module.css";

const eventTypeOptions: ProjectActivityEventType[] = [
  "PROJECT_CREATED",
  "DOCUMENTATION_IMPORTED",
  "DOCUMENT_PAGE_CREATED",
  "DOCUMENT_PAGE_UPDATED",
  "DOCUMENT_PAGE_SUBMITTED",
  "DOCUMENT_PAGE_APPROVED",
  "DOCUMENT_PAGE_ARCHIVED",
  "CONTEXT_SNAPSHOT_CREATED",
  "ROADMAP_IMPORTED",
  "ROADMAP_ACTIVATED",
  "ROADMAP_ARCHIVED",
  "BACKLOG_IMPORTED",
  "BACKLOG_ITEM_CREATED",
  "BACKLOG_ITEM_UPDATED",
  "BACKLOG_REORDERED",
  "BACKLOG_ITEM_ARCHIVED",
  "SPRINT_CREATED",
  "SPRINT_ITEMS_ADDED",
  "SPRINT_STARTED",
  "SPRINT_BOARD_MOVED",
  "SPRINT_COMPLETED",
  "SPRINT_CANCELLED",
];

const resourceKindOptions: ProjectActivityResourceKind[] = [
  "PROJECT",
  "DOCUMENTATION",
  "DOCUMENT_PAGE",
  "CONTEXT_SNAPSHOT",
  "ROADMAP",
  "BACKLOG",
  "BACKLOG_ITEM",
  "SPRINT",
  "SPRINT_ITEM",
  "TEAM_MEMBER",
];

const categoryTones: Record<ProjectActivityEvent["category"], BadgeTone> = {
  PROJECT: "neutral",
  DOCUMENTATION: "info",
  SNAPSHOT: "info",
  ROADMAP: "success",
  BACKLOG: "warning",
  SCRUM: "danger",
  TEAM: "neutral",
};

export function ProjectActivityPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [type, setType] = useState<ProjectActivityEventType | "">("");
  const [resourceKind, setResourceKind] = useState<ProjectActivityResourceKind | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cursorStack, setCursorStack] = useState<string[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const filters = useMemo<ProjectActivityFilters>(
    () => ({
      type,
      resourceKind,
      from: from ? new Date(from).toISOString() : undefined,
      to: to ? new Date(to).toISOString() : undefined,
      limit: 25,
      cursor,
    }),
    [cursor, from, resourceKind, to, type],
  );
  const projectQuery = useProject(projectId, true);
  const activityQuery = useProjectActivity(projectId, filters, true);
  const activity = activityQuery.data;

  function resetPaging() {
    setCursor(undefined);
    setCursorStack([]);
  }

  function goNext() {
    if (!activity?.nextCursor) return;
    setCursorStack((current) => [...current, cursor ?? ""]);
    setCursor(activity.nextCursor);
  }

  function goPrevious() {
    setCursorStack((current) => {
      const previous = [...current];
      const nextCursor = previous.pop();
      setCursor(nextCursor || undefined);
      return previous;
    });
  }

  if (projectQuery.isPending || activityQuery.isPending) {
    return <DataPageState kind="loading" title="Actividad" description="Cargando timeline auditado." />;
  }

  if (isForbidden(projectQuery.error) || isForbidden(activityQuery.error)) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de activity para este proyecto." />;
  }

  if (projectQuery.isError || activityQuery.isError || !projectQuery.data || !activity) {
    return (
      <DataPageState
        kind="error"
        title="Actividad"
        description={getReasonCodeCopy(
          activityQuery.error ?? projectQuery.error,
          "No pudimos cargar la actividad auditada del proyecto.",
        )}
        onRetry={() => void activityQuery.refetch()}
      />
    );
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p>Project OS · Activity</p>
          <h1>Actividad · {projectQuery.data.key}</h1>
          <span>Timeline read-only derivado del audit trail existente.</span>
        </div>
        <Button onClick={() => router.push(`/projects/${projectId}`)} variant="secondary">
          Volver al proyecto
        </Button>
      </header>

      <Card>
        <CardHeader
          title="Filtros"
          description="Consulta eventos auditados sin crear nuevos eventos de lectura."
        />
        <CardBody className={styles.filters}>
          <label className={styles.field}>
            Tipo
            <select
              aria-label="Filtrar por tipo de evento"
              value={type}
              onChange={(event) => {
                setType(event.target.value as ProjectActivityEventType | "");
                resetPaging();
              }}
            >
              <option value="">Todos</option>
              {eventTypeOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            Recurso
            <select
              aria-label="Filtrar por recurso"
              value={resourceKind}
              onChange={(event) => {
                setResourceKind(event.target.value as ProjectActivityResourceKind | "");
                resetPaging();
              }}
            >
              <option value="">Todos</option>
              {resourceKindOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            Desde
            <input
              aria-label="Filtrar desde"
              type="datetime-local"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                resetPaging();
              }}
            />
          </label>
          <label className={styles.field}>
            Hasta
            <input
              aria-label="Filtrar hasta"
              type="datetime-local"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                resetPaging();
              }}
            />
          </label>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Timeline"
          description={`${activity.items.length} eventos visibles, ordenados del mas reciente al mas antiguo.`}
        />
        <CardBody className={styles.timeline}>
          {activity.items.length === 0 ? (
            <DataPageState kind="empty" title="Sin actividad" description="No hay eventos para los filtros seleccionados." />
          ) : null}
          {activity.items.map((event) => <ActivityEventCard event={event} key={event.id} />)}
          <div className={styles.pager}>
            <Button onClick={goPrevious} variant="secondary" disabled={cursorStack.length === 0}>
              Anterior
            </Button>
            <Button onClick={goNext} variant="secondary" disabled={!activity.nextCursor}>
              Siguiente
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function ActivityEventCard({ event }: { event: ProjectActivityEvent }) {
  return (
    <article className={styles.event}>
      <div className={styles.eventRail} aria-hidden="true" />
      <div className={styles.eventBody}>
        <div className={styles.eventTopline}>
          <Badge tone={categoryTones[event.category]}>{event.category}</Badge>
          <span>{formatDateTime(event.occurredAt)}</span>
        </div>
        <h2>{event.title}</h2>
        <p>{event.summary}</p>
        <div className={styles.metaGrid}>
          <span><strong>Tipo:</strong> {event.type}</span>
          <span><strong>Actor:</strong> {event.actor.displayName ?? event.actor.email ?? event.actor.id}</span>
          <span><strong>Recurso:</strong> {event.resource.kind}</span>
          {event.resource.href ? (
            <Link href={event.resource.href}>Abrir superficie</Link>
          ) : null}
        </div>
        {Object.keys(event.metadata).length > 0 ? (
          <dl className={styles.metadata}>
            {Object.entries(event.metadata).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{formatMetadataValue(value)}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {event.relatedResources.length > 0 ? (
          <div className={styles.related}>
            {event.relatedResources.map((resource) =>
              resource.href ? (
                <Link href={resource.href} key={`${resource.kind}-${resource.href}`}>
                  {resource.label ?? resource.kind}
                </Link>
              ) : null,
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function isForbidden(error: unknown) {
  return isApiError(error) && error.statusCode === 403;
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatMetadataValue(value: unknown) {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "-";
}
