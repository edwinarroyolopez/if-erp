"use client";

import {
  DndContext,
  PointerSensor,
  type DragEndEvent,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { isApiError } from "@/services/api/api-error";
import type {
  ProjectBacklogImportPreviewResponse,
  ProjectBacklogItem,
  ProjectSprint,
  ProjectSprintItem,
} from "@/services/api/api-contracts";
import {
  useAddProjectSprintItems,
  useArchiveProjectBacklogItem,
  useCommitBacklogImportFromRoadmap,
  usePreviewBacklogImportFromRoadmap,
  useProject,
  useProjectBacklog,
  useProjectSprints,
  useProjectTeam,
  useReorderProjectBacklogItems,
  useRemoveProjectSprintItem,
  useUpdateProjectBacklogItem,
} from "../projects.hooks";
import { BacklogFilters, type BacklogFiltersValue } from "./BacklogFilters";
import { BacklogImportPanel } from "./BacklogImportPanel";
import { BacklogList } from "./BacklogList";
import styles from "./ProjectBacklogPage.module.css";

export function ProjectBacklogPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const backlogQuery = useProjectBacklog(projectId, true);
  const teamQuery = useProjectTeam(projectId, true);
  const sprintsQuery = useProjectSprints(projectId, true);
  const previewMutation = usePreviewBacklogImportFromRoadmap(projectId);
  const commitMutation = useCommitBacklogImportFromRoadmap(projectId);
  const updateMutation = useUpdateProjectBacklogItem(projectId);
  const addSprintItemsMutation = useAddProjectSprintItems(projectId);
  const removeSprintItemMutation = useRemoveProjectSprintItem(projectId);
  const reorderMutation = useReorderProjectBacklogItems(projectId);
  const archiveMutation = useArchiveProjectBacklogItem(projectId);
  const [preview, setPreview] =
    useState<ProjectBacklogImportPreviewResponse | null>(null);
  const [filters, setFilters] = useState<BacklogFiltersValue>({
    status: "ALL",
    type: "ALL",
  });
  const [viewMode, setViewMode] = useState<"list" | "cards">("list");
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger" | "info";
    title: string;
    description?: string;
  } | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  if (
    projectQuery.isPending ||
    backlogQuery.isPending ||
    teamQuery.isPending ||
    sprintsQuery.isPending
  ) {
    return (
      <DataPageState
        description="Cargando backlog real."
        kind="loading"
        title="Backlog"
      />
    );
  }
  if (
    isForbidden(projectQuery.error) ||
    isForbidden(backlogQuery.error) ||
    isForbidden(teamQuery.error) ||
    isForbidden(sprintsQuery.error)
  ) {
    return (
      <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura del backlog de este proyecto." />
    );
  }
  if (
    projectQuery.isError ||
    backlogQuery.isError ||
    teamQuery.isError ||
    sprintsQuery.isError ||
    !projectQuery.data ||
    !backlogQuery.data ||
    !teamQuery.data ||
    !sprintsQuery.data
  ) {
    return (
      <DataPageState
        description="No pudimos cargar backlog."
        kind="error"
        title="Backlog"
      />
    );
  }

  const activeRoadmap = backlogQuery.data.activeRoadmap;
  const items = backlogQuery.data.items;
  const assignableMembers = teamQuery.data.items.filter(
    (member) => member.status !== "INACTIVE",
  );
  const planningSprints = sprintsQuery.data.items.filter(
    (sprint) => sprint.status === "PLANNING",
  );
  const reservedBacklogItemIds = new Set(
    sprintsQuery.data.items
      .filter((sprint) => sprint.status === "PLANNING" || sprint.status === "ACTIVE")
      .flatMap((sprint) => sprint.items.map((item) => item.backlogItemId)),
  );
  const visibleBacklogItems = items.filter(
    (item) =>
      item.status !== "SELECTED_FOR_SPRINT" &&
      !reservedBacklogItemIds.has(item.id),
  );
  const filteredItems = visibleBacklogItems.filter(
    (item) =>
      (filters.status === "ALL" || item.status === filters.status) &&
      (filters.type === "ALL" || item.type === filters.type),
  );

  function previewImport() {
    previewMutation.mutate(undefined, {
      onSuccess: (response) => {
        setPreview(response);
        setFeedback({
          tone: "success",
          title: "Preview backlog listo",
          description: "No se escribio backlog oficial.",
        });
      },
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo preparar preview backlog.")),
    });
  }

  function commitImport() {
    if (!preview) return;
    commitMutation.mutate(preview.previewToken, {
      onSuccess: (response) => {
        setPreview(null);
        setFeedback({
          tone: "success",
          title: "Backlog importado",
          description: `${response.summary.created} creados, ${response.summary.skipped} omitidos.`,
        });
      },
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo confirmar backlog.")),
    });
  }

  function updateItem(
    item: ProjectBacklogItem,
    payload: Record<string, unknown>,
    sprintId?: string,
  ) {
    const targetSprint = planningSprints.find((sprint) => sprint.id === sprintId);
    const alreadyInSprint = Boolean(
      targetSprint?.items.some((sprintItem) => sprintItem.backlogItemId === item.id),
    );
    updateMutation.mutate(
      { itemId: item.id, payload: payload as never },
      {
        onSuccess: () => {
          if (sprintId && !alreadyInSprint) {
            addSprintItemsMutation.mutate(
              { sprintId, backlogItemIds: [item.id] },
              {
                onSuccess: () =>
                  setFeedback({
                    tone: "success",
                    title: "Backlog actualizado",
                    description: "Item asignado al sprint abierto.",
                  }),
                onError: (error) =>
                  setFeedback(
                    toFeedback(error, "No se pudo asignar item al sprint."),
                  ),
              },
            );
            return;
          }
          setFeedback({ tone: "success", title: "Backlog actualizado" });
        },
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo actualizar item.")),
      },
    );
  }

  function archiveItem(item: ProjectBacklogItem) {
    archiveMutation.mutate(item, {
      onSuccess: () =>
        setFeedback({ tone: "success", title: "Item archivado" }),
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo archivar item.")),
    });
  }

  function assignItemToPlanningSprint(item: ProjectBacklogItem, sprintId: string) {
    const sprint = planningSprints.find((candidate) => candidate.id === sprintId);
    if (!sprint) return;
    const sprintName = sprint.name;
    if (sprint.items.some((sprintItem) => sprintItem.backlogItemId === item.id)) {
      return;
    }

    function addToSprint() {
      addSprintItemsMutation.mutate(
        { sprintId, backlogItemIds: [item.id] },
        {
          onSuccess: () =>
            setFeedback({
              tone: "success",
              title: "Card asignada al sprint",
              description: `${item.title} ahora pertenece a ${sprintName}.`,
            }),
          onError: (error) =>
            setFeedback(toFeedback(error, "No se pudo asignar card al sprint.")),
        },
      );
    }

    if (item.status !== "READY") {
      updateMutation.mutate(
        {
          itemId: item.id,
          payload: { expectedVersion: item.version, status: "READY" } as never,
        },
        {
          onSuccess: addToSprint,
          onError: (error) =>
            setFeedback(toFeedback(error, "No se pudo preparar card para sprint.")),
        },
      );
      return;
    }

    addToSprint();
  }

  function removeItemFromPlanningSprint(input: {
    sprintId: string;
    sprintItemId: string;
    expectedVersion: number;
    title: string;
  }) {
    removeSprintItemMutation.mutate(
      {
        sprintId: input.sprintId,
        itemId: input.sprintItemId,
        expectedVersion: input.expectedVersion,
      },
      {
        onSuccess: () =>
          setFeedback({
            tone: "success",
            title: "Card devuelta al backlog",
            description: `${input.title} volvio a READY y salio del sprint.`,
          }),
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo devolver card al backlog.")),
      },
    );
  }

  function handleDragEnd(event: DragEndEvent) {
    const activeData = event.active.data.current as
      | {
          type?: string;
          sprintId?: string;
          sprintItemId?: string;
          expectedVersion?: number;
          title?: string;
        }
      | undefined;
    if (event.over?.id === "backlog-drop" && activeData?.type === "sprint-item") {
      if (!activeData.sprintId || !activeData.sprintItemId || !activeData.expectedVersion) return;
      removeItemFromPlanningSprint({
        expectedVersion: activeData.expectedVersion,
        sprintId: activeData.sprintId,
        sprintItemId: activeData.sprintItemId,
        title: activeData.title ?? "Card",
      });
      return;
    }

    if (activeData?.type === "sprint-item") return;

    const sprintId = String(event.over?.id ?? "").replace(
      "planning-sprint-drop:",
      "",
    );
    if (!event.over || !sprintId) return;
    const item = visibleBacklogItems.find(
      (candidate) => candidate.id === String(event.active.id),
    );
    if (!item) return;
    assignItemToPlanningSprint(item, sprintId);
  }

  function moveItem(item: ProjectBacklogItem, direction: -1 | 1) {
    const ordered = [...items].sort((left, right) => left.order - right.order);
    const index = ordered.findIndex((candidate) => candidate.id === item.id);
    const swapIndex = index + direction;
    if (index < 0 || swapIndex < 0 || swapIndex >= ordered.length) return;
    const next = [...ordered];
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
    reorderMutation.mutate(
      next.map((candidate, order) => ({
        id: candidate.id,
        order,
        expectedVersion: candidate.version,
      })),
      {
        onSuccess: () =>
          setFeedback({ tone: "success", title: "Backlog reordenado" }),
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo reordenar backlog.")),
      },
    );
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p>Project OS · Backlog</p>
          <h1>Backlog · {projectQuery.data.key}</h1>
          <span>
            Items oficiales nacen desde roadmap activo por accion explicita.
            Scrum queda para Loop 8.
          </span>
        </div>
        <Button
          onClick={() => router.push(`/projects/${projectId}`)}
          variant="secondary"
        >
          Volver al proyecto
        </Button>
      </header>

      {feedback ? (
        <InlineFeedback
          description={feedback.description}
          title={feedback.title}
          tone={feedback.tone}
        />
      ) : null}

      {!activeRoadmap ? (
        <Card>
          <CardHeader
            title="Roadmap activo requerido"
            description="Activa una version de roadmap antes de convertir candidatos a backlog oficial."
          />
          <CardBody>
            <div className={styles.emptyState}>
              <p>No hay roadmap activo para importar backlog.</p>
              <Button
                onClick={() => router.push(`/projects/${projectId}/roadmap`)}
                variant="primary"
              >
                Ir a Roadmap
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <BacklogImportPanel
          activeRoadmapTitle={
            activeRoadmap.activeVersion?.title ?? activeRoadmap.title
          }
          committing={commitMutation.isPending}
          disabled={!activeRoadmap}
          onCommit={commitImport}
          onPreview={previewImport}
          preview={preview}
          previewing={previewMutation.isPending}
        />
      )}

      <Card>
        <CardHeader
          title="Backlog oficial"
          description="Agrupado por milestone y epic, con trazabilidad a roadmap, snapshot y source references."
          action={
            <div className={styles.toolbarActions}>
              <div className={styles.viewToggle} aria-label="Vista del backlog">
                <button
                  aria-pressed={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                  type="button"
                >
                  Lista
                </button>
                <button
                  aria-pressed={viewMode === "cards"}
                  onClick={() => setViewMode("cards")}
                  type="button"
                >
                  Cards
                </button>
              </div>
              <BacklogFilters filters={filters} onChange={setFilters} />
            </div>
          }
        />
        <CardBody>
          {items.length === 0 ? (
            <p className={styles.emptyText}>
              Aun no hay backlog persistido. Ejecuta preview y commit desde
              roadmap activo.
            </p>
          ) : null}
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            {planningSprints.length > 0 ? (
              <PlanningSprintRail
                onRemoveItem={(sprint, item) =>
                  removeItemFromPlanningSprint({
                    expectedVersion: item.version,
                    sprintId: sprint.id,
                    sprintItemId: item.id,
                    title: item.title,
                  })
                }
                sprints={planningSprints}
              />
            ) : null}
            <BacklogDropZone>
              <BacklogList
                assignableMembers={assignableMembers}
                canDragToSprint={planningSprints.length > 0}
                items={filteredItems}
                onArchive={archiveItem}
                onMoveDown={(item) => moveItem(item, 1)}
                onMoveUp={(item) => moveItem(item, -1)}
                onUpdate={updateItem}
                planningSprints={planningSprints}
                viewMode={viewMode}
              />
            </BacklogDropZone>
          </DndContext>
        </CardBody>
      </Card>
    </div>
  );
}

function PlanningSprintRail({
  onRemoveItem,
  sprints,
}: {
  onRemoveItem(sprint: ProjectSprint, item: ProjectSprintItem): void;
  sprints: ProjectSprint[];
}) {
  return (
    <section className={styles.planningSprintRail} aria-label="Sprints en planning">
      <div className={styles.planningSprintRailHeader}>
        <div>
          <p>Planning sprint</p>
          <h3>Arrastra cards aqui para asignarlas inmediatamente</h3>
        </div>
        <span>{sprints.length} disponibles</span>
      </div>
      <p className={styles.planningSprintHint}>Arrastra backlog hacia un sprint para asignar. Arrastra una card del sprint hacia Backlog oficial para quitarla y devolverla a READY.</p>
      <div className={styles.planningSprintTargets}>
        {sprints.map((sprint) => (
          <PlanningSprintDropTarget key={sprint.id} onRemoveItem={onRemoveItem} sprint={sprint} />
        ))}
      </div>
    </section>
  );
}

function PlanningSprintDropTarget({
  onRemoveItem,
  sprint,
}: {
  onRemoveItem(sprint: ProjectSprint, item: ProjectSprintItem): void;
  sprint: ProjectSprint;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `planning-sprint-drop:${sprint.id}`,
  });

  return (
    <div
      className={styles.planningSprintTarget}
      data-over={isOver}
      ref={setNodeRef}
    >
      <span>{sprint.status}</span>
      <strong>{sprint.name}</strong>
      <small>{sprint.items.length} cards asignadas</small>
      {sprint.items.length > 0 ? (
        <div className={styles.planningSprintItems}>
          {sprint.items
            .slice()
            .sort((left, right) => left.order - right.order)
            .map((item) => (
              <DraggableSprintItemCard
                item={item}
                key={item.id}
                onRemove={() => onRemoveItem(sprint, item)}
                sprintId={sprint.id}
              />
            ))}
        </div>
      ) : null}
    </div>
  );
}

function DraggableSprintItemCard({
  item,
  onRemove,
  sprintId,
}: {
  item: ProjectSprintItem;
  onRemove(): void;
  sprintId: string;
}) {
  const { attributes, isDragging, listeners, setNodeRef, transform } = useDraggable({
    id: `sprint-item:${sprintId}:${item.id}`,
    data: {
      expectedVersion: item.version,
      sprintId,
      sprintItemId: item.id,
      title: item.title,
      type: "sprint-item",
    },
  });

  return (
    <article
      className={styles.planningSprintItem}
      data-dragging={isDragging}
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      {...attributes}
      {...listeners}
    >
      <span>{item.boardStatus}</span>
      <strong>{item.title}</strong>
      <small>{item.type} · P{item.priority}</small>
      <Button onClick={onRemove} size="sm" variant="ghost">
        Quitar
      </Button>
    </article>
  );
}

function BacklogDropZone({ children }: { children: ReactNode }) {
  const { isOver, setNodeRef } = useDroppable({ id: "backlog-drop" });

  return (
    <div className={styles.backlogDropZone} data-over={isOver} ref={setNodeRef}>
      <div className={styles.backlogDropHint}>Backlog oficial · suelta aqui para quitar del sprint</div>
      {children}
    </div>
  );
}

function isForbidden(error: unknown) {
  return isApiError(error) && error.statusCode === 403;
}

function toFeedback(error: unknown, fallback: string) {
  if (isApiError(error)) {
    return {
      tone: "danger" as const,
      title: error.message || fallback,
      description: `reasonCode: ${error.reasonCode}${error.requestId ? ` · requestId: ${error.requestId}` : ""}`,
    };
  }
  return { tone: "danger" as const, title: fallback };
}
