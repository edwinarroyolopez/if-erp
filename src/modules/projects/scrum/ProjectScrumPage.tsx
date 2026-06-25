"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { ScrumBoard as SharedScrumBoard } from "@/components/scrum/scrum-board/ScrumBoard";
import type { ScrumBoardColumn, ScrumCardRecord, ScrumPriority, ScrumStatus, ScrumStatusOption } from "@/components/scrum/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader, ModalOverlay } from "@/components/ui/modal";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { isApiError } from "@/services/api/api-error";
import type {
  ProjectBacklogItem,
  ProjectSprint,
  ProjectSprintBoardStatus,
  ProjectSprintItem,
} from "@/services/api/api-contracts";
import {
  useAddProjectSprintItems,
  useCancelProjectSprint,
  useCompleteProjectSprint,
  useCreateProjectSprint,
  useMoveProjectSprintItem,
  useProject,
  useProjectBacklog,
  useProjectSprints,
  useProjects,
  useStartProjectSprint,
  useUpdateProjectBacklogItem,
} from "../projects.hooks";
import styles from "./ProjectScrumPage.module.css";

const boardLabels: Record<ProjectSprintBoardStatus, string> = {
  TO_DO: "To Do",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  BLOCKED: "Blocked",
  DONE: "Done",
};

const sprintStatusOptions: ScrumStatusOption[] = [
  { value: "todo", label: "To Do", description: "Trabajo comprometido y listo para iniciar." },
  { value: "inProgress", label: "In Progress", description: "Ejecucion activa del sprint." },
  { value: "review", label: "Review", description: "Validacion funcional o tecnica." },
  { value: "blocked", label: "Blocked", description: "Trabajo detenido por dependencia o bloqueo." },
  { value: "done", label: "Done", description: "Trabajo terminado dentro del sprint." },
];

export function ProjectScrumPage({ projectId }: { projectId?: string }) {
  const router = useRouter();
  const meQuery = useAuthMe(!projectId);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const projectsQuery = useProjects(organizationId, !projectId && Boolean(organizationId));
  const selectedProjectId = projectId ?? "";
  const projectQuery = useProject(selectedProjectId, Boolean(selectedProjectId));
  const backlogQuery = useProjectBacklog(selectedProjectId, Boolean(selectedProjectId));
  const sprintsQuery = useProjectSprints(selectedProjectId, Boolean(selectedProjectId));
  const createSprintMutation = useCreateProjectSprint(selectedProjectId);
  const addItemsMutation = useAddProjectSprintItems(selectedProjectId);
  const updateBacklogMutation = useUpdateProjectBacklogItem(selectedProjectId);
  const startSprintMutation = useStartProjectSprint(selectedProjectId);
  const moveItemMutation = useMoveProjectSprintItem(selectedProjectId);
  const completeSprintMutation = useCompleteProjectSprint(selectedProjectId);
  const cancelSprintMutation = useCancelProjectSprint(selectedProjectId);
  const [selectedSprintId, setSelectedSprintId] = useState<string>("");
  const [selectedBacklogIds, setSelectedBacklogIds] = useState<string[]>([]);
  const [detailCardId, setDetailCardId] = useState<string | null>(null);
  const [name, setName] = useState("Sprint operativo");
  const [goal, setGoal] = useState("Conectar backlog real al board persistido");
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger" | "info" | "warning";
    title: string;
    description?: string;
  } | null>(null);

  if (!projectId) {
    return (
      <Card>
        <CardHeader
          title="Scrum · Project OS"
          description="Selecciona un proyecto real. Esta superficie no usa demo local ni localStorage."
        />
        <CardBody className={styles.stack}>
          {projectsQuery.isPending || meQuery.isPending ? (
            <DataPageState kind="loading" title="Proyectos" description="Cargando proyectos reales." />
          ) : null}
          {projectsQuery.data ? (
            <label className={styles.field}>
              Proyecto
              <select
                aria-label="Seleccionar proyecto Scrum"
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) {
                    router.push(`/scrum?projectId=${event.target.value}`);
                  }
                }}
              >
                <option value="">Selecciona un proyecto</option>
                {projectsQuery.data.items.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.key} · {project.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </CardBody>
      </Card>
    );
  }

  if (projectQuery.isPending || backlogQuery.isPending || sprintsQuery.isPending) {
    return <DataPageState kind="loading" title="Scrum" description="Cargando Scrum real." />;
  }
  if (isForbidden(projectQuery.error) || isForbidden(backlogQuery.error) || isForbidden(sprintsQuery.error)) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de Scrum para este proyecto." />;
  }
  if (projectQuery.isError || backlogQuery.isError || sprintsQuery.isError || !projectQuery.data || !backlogQuery.data || !sprintsQuery.data) {
    return <DataPageState kind="error" title="Scrum" description="No pudimos cargar Scrum real." />;
  }

  const sprints = sprintsQuery.data.items;
  const selectedSprint = resolveSelectedSprint(sprints, selectedSprintId);
  const readyBacklog = backlogQuery.data.items.filter((item) => item.status === "READY");
  const preparableBacklog = backlogQuery.data.items.filter((item) => item.status === "UNREFINED");
  const nonReadyCount = backlogQuery.data.items.filter((item) => item.status !== "READY").length;
  const activeSprint = sprints.find((sprint) => sprint.status === "ACTIVE");
  const detailSprintItem = detailCardId && selectedSprint ? selectedSprint.items.find((item) => item.id === detailCardId) ?? null : null;
  const detailBacklogItem = detailSprintItem ? backlogQuery.data.items.find((item) => item.id === detailSprintItem.backlogItemId) ?? null : null;
  const selectedSprintItemCount = selectedSprint?.items.length ?? 0;
  const canOpenSelectedSprint =
    Boolean(selectedSprint) &&
    selectedSprint?.status === "PLANNING" &&
    selectedSprintItemCount > 0 &&
    (!activeSprint || activeSprint.id === selectedSprint.id);

  function createSprint() {
    createSprintMutation.mutate(
      { name, goal },
      {
        onSuccess: (sprint) => {
          setSelectedSprintId(sprint.id);
          setFeedback({ tone: "success", title: "Sprint creado", description: "Estado inicial PLANNING." });
        },
        onError: (error) => setFeedback(toFeedback(error, "No se pudo crear sprint.")),
      },
    );
  }

  function addSelectedItems() {
    if (!selectedSprint || selectedBacklogIds.length === 0) return;
    addItemsMutation.mutate(
      { sprintId: selectedSprint.id, backlogItemIds: selectedBacklogIds },
      {
        onSuccess: (sprint) => {
          setSelectedSprintId(sprint.id);
          setSelectedBacklogIds([]);
          setFeedback({ tone: "success", title: "Items agregados", description: "Backlog reservado como SELECTED_FOR_SPRINT." });
        },
        onError: (error) => setFeedback(toFeedback(error, "No se pudieron agregar items.")),
      },
    );
  }

  function markBacklogReady(item: ProjectBacklogItem) {
    updateBacklogMutation.mutate(
      {
        itemId: item.id,
        payload: { expectedVersion: item.version, status: "READY" },
      },
      {
        onSuccess: (updatedItem) => {
          setSelectedBacklogIds(Array.from(new Set([...selectedBacklogIds, updatedItem.id])));
          setFeedback({ tone: "success", title: "Card lista para sprint", description: `${updatedItem.title} ahora puede agregarse.` });
        },
        onError: (error) => setFeedback(toFeedback(error, "No se pudo marcar READY.")),
      },
    );
  }

  function startSprint(sprint: ProjectSprint) {
    startSprintMutation.mutate(sprint.id, {
      onSuccess: () => setFeedback({ tone: "success", title: "Sprint abierto", description: "El board queda activo para mover cards." }),
      onError: (error) => setFeedback(toFeedback(error, "No se pudo abrir sprint.")),
    });
  }

  function completeSprint(sprint: ProjectSprint) {
    completeSprintMutation.mutate(sprint.id, {
      onSuccess: () => setFeedback({ tone: "success", title: "Sprint completado" }),
      onError: (error) => setFeedback(toFeedback(error, "No se pudo completar sprint.")),
    });
  }

  function cancelSprint(sprint: ProjectSprint) {
    cancelSprintMutation.mutate(sprint.id, {
      onSuccess: () => setFeedback({ tone: "warning", title: "Sprint cancelado", description: "Backlog no terminado vuelve a READY." }),
      onError: (error) => setFeedback(toFeedback(error, "No se pudo cancelar sprint.")),
    });
  }

  function moveCard(cardId: string, toStatus: ScrumStatus, order = 0) {
    if (!selectedSprint) {
      return { ok: false, title: "Sprint no disponible", text: "Selecciona un sprint antes de mover cards.", tone: "warning" as const };
    }
    if (selectedSprint.status !== "ACTIVE") {
      return { ok: false, title: "Sprint no abierto", text: "Abre el sprint para mover cards en el board.", tone: "warning" as const };
    }
    const item = selectedSprint.items.find((candidate) => candidate.id === cardId);
    const boardStatus = scrumToBoardStatus(toStatus);
    if (!item || !boardStatus) {
      return { ok: false, title: "Movimiento no aplicado", text: "No fue posible resolver la card o el destino.", tone: "warning" as const };
    }
    moveItemMutation.mutate(
      {
        sprintId: selectedSprint.id,
        itemId: item.id,
        toStatus: boardStatus,
        order,
        expectedVersion: item.version,
      },
      {
        onSuccess: () => setFeedback({ tone: "success", title: `Card movida a ${boardLabels[boardStatus]}` }),
        onError: (error) => setFeedback(toFeedback(error, "No se pudo mover card.")),
      },
    );

    return {
      ok: true,
      title: "Movimiento enviado",
      text: `${item.title} se esta guardando en ${boardLabels[boardStatus]}.`,
      tone: "info" as const,
      card: sprintItemToScrumCard(item),
    };
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p>Project OS · Scrum</p>
          <h1>Scrum · {projectQuery.data.key}</h1>
          <span>Sprints reales conectados a backlog READY y board persistido en backend.</span>
        </div>
        <Button onClick={() => router.push(`/projects/${projectId}`)} variant="secondary">
          Volver al proyecto
        </Button>
      </header>

      {feedback ? <InlineFeedback title={feedback.title} description={feedback.description} tone={feedback.tone} /> : null}

      <div className={styles.grid}>
        <aside className={styles.stack}>
          <Card>
            <CardHeader title="Crear sprint" description="Todo sprint inicia en PLANNING." />
            <CardBody className={styles.form}>
              <label className={styles.field}>
                Nombre
                <input value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label className={styles.field}>
                Goal
                <textarea value={goal} onChange={(event) => setGoal(event.target.value)} />
              </label>
              <Button onClick={createSprint} variant="primary" disabled={createSprintMutation.isPending}>
                Crear sprint
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Sprints" description="Solo puede existir uno ACTIVE por proyecto." />
            <CardBody className={styles.sprintList}>
              {sprints.length === 0 ? <p className={styles.muted}>No hay sprints creados.</p> : null}
              {sprints.map((sprint) => (
                <button
                  className={`${styles.sprintButton} ${selectedSprint?.id === sprint.id ? styles.sprintButtonActive : ""}`}
                  key={sprint.id}
                  onClick={() => setSelectedSprintId(sprint.id)}
                  type="button"
                >
                  <strong>{sprint.name}</strong>
                  <br />
                  <span className={styles.status}>{sprint.status}</span>
                  <span className={styles.muted}> · {sprint.items.length} items</span>
                </button>
              ))}
            </CardBody>
          </Card>

          <SprintPlanningPanel
            activeSprint={activeSprint}
            canOpenSelectedSprint={canOpenSelectedSprint}
            onAdd={addSelectedItems}
            onCancel={cancelSprint}
            onGoBacklog={() => router.push(`/projects/${projectId}/backlog`)}
            onMarkReady={markBacklogReady}
            onSelectAllReady={() => setSelectedBacklogIds(readyBacklog.map((item) => item.id))}
            onStart={startSprint}
            preparableBacklog={preparableBacklog}
            readyBacklog={readyBacklog}
            selectedBacklogIds={selectedBacklogIds}
            selectedSprint={selectedSprint}
            setSelectedBacklogIds={setSelectedBacklogIds}
            nonReadyCount={nonReadyCount}
          />
        </aside>

        <main className={styles.stack}>
          <Card>
            <CardHeader
              title="Board real"
              description="Abre el sprint para activar el board. Cada movimiento persiste con expectedVersion."
              action={selectedSprint ? <Badge tone="info">{selectedSprint.status}</Badge> : undefined}
            />
            <CardBody>
              {!selectedSprint ? <p className={styles.muted}>Crea un sprint para planificar cards del backlog.</p> : null}
              {selectedSprint ? (
                <RealSprintBoard
                  onBoardAction={(result) => setFeedback({ tone: result.tone, title: result.title, description: result.text })}
                  onMoveCard={moveCard}
                  onOpenCard={(card) => setDetailCardId(card.id)}
                  sprint={selectedSprint}
                />
              ) : null}
            </CardBody>
          </Card>

          {selectedSprint?.status === "ACTIVE" ? (
            <Card>
              <CardHeader title="Completion" description="Completar no inventa estado cerrado de backlog; sprint items quedan como evidencia." />
              <CardBody>
                <Button onClick={() => completeSprint(selectedSprint)} variant="primary">
                  Completar sprint
                </Button>
              </CardBody>
            </Card>
          ) : null}
        </main>
      </div>
      <SprintCardDetailModal
        backlogItem={detailBacklogItem}
        item={detailSprintItem}
        onOpenChange={(open) => {
          if (!open) setDetailCardId(null);
        }}
        open={Boolean(detailSprintItem)}
      />
    </div>
  );
}

function SprintPlanningPanel({
  activeSprint,
  canOpenSelectedSprint,
  nonReadyCount,
  onAdd,
  onCancel,
  onGoBacklog,
  onMarkReady,
  onSelectAllReady,
  onStart,
  preparableBacklog,
  readyBacklog,
  selectedBacklogIds,
  selectedSprint,
  setSelectedBacklogIds,
}: {
  activeSprint?: ProjectSprint;
  canOpenSelectedSprint: boolean;
  nonReadyCount: number;
  onAdd(): void;
  onCancel(sprint: ProjectSprint): void;
  onGoBacklog(): void;
  onMarkReady(item: ProjectBacklogItem): void;
  onSelectAllReady(): void;
  onStart(sprint: ProjectSprint): void;
  preparableBacklog: ProjectBacklogItem[];
  readyBacklog: ProjectBacklogItem[];
  selectedBacklogIds: string[];
  selectedSprint?: ProjectSprint;
  setSelectedBacklogIds(ids: string[]): void;
}) {
  const selectedCount = selectedBacklogIds.length;
  const visiblePreparableBacklog = preparableBacklog.slice(0, 8);

  return (
    <Card>
      <CardHeader
        title="Planificar y abrir"
        description="Selecciona cards READY, agrégalas al sprint PLANNING y luego ábrelo."
      />
      <CardBody className={styles.stack}>
        {!selectedSprint ? (
          <div className={styles.emptyAction}>
            <strong>No hay sprint seleccionado.</strong>
            <p>Crea un sprint arriba; se seleccionará automáticamente para agregar backlog.</p>
          </div>
        ) : null}
        {selectedSprint?.status === "PLANNING" ? (
          <>
            <div className={styles.planningSummary}>
              <span>Sprint en planning</span>
              <strong>{selectedSprint.name}</strong>
              <small>{selectedSprint.items.length} cards dentro · {readyBacklog.length} READY disponibles</small>
            </div>
            {readyBacklog.length === 0 ? (
              <div className={styles.emptyAction}>
                <strong>No hay backlog READY.</strong>
                <p>Prepara cards desde esta vista o entra al Backlog para refinar en detalle.</p>
                <Button variant="secondary" onClick={onGoBacklog}>
                  Ir a Backlog
                </Button>
              </div>
            ) : null}
            {readyBacklog.length > 0 ? (
              <div className={styles.backlogToolbar}>
                <span>{readyBacklog.length} cards READY disponibles</span>
                <div>
                  <Button onClick={onSelectAllReady} size="sm" variant="secondary">
                    Seleccionar todas
                  </Button>
                  <Button onClick={() => setSelectedBacklogIds([])} size="sm" variant="ghost" disabled={selectedCount === 0}>
                    Limpiar
                  </Button>
                </div>
              </div>
            ) : null}
            {readyBacklog.map((item) => (
              <label
                className={`${styles.readyItem} ${selectedBacklogIds.includes(item.id) ? styles.readyItemSelected : ""}`}
                key={item.id}
              >
                <input
                  checked={selectedBacklogIds.includes(item.id)}
                  onChange={(event) => {
                    if (event.target.checked) {
                      setSelectedBacklogIds([...selectedBacklogIds, item.id]);
                    } else {
                      setSelectedBacklogIds(selectedBacklogIds.filter((id) => id !== item.id));
                    }
                  }}
                  type="checkbox"
                />
                <span>
                  <strong>{item.title}</strong>
                  <span>{item.type} · prioridad {item.priority}</span>
                </span>
              </label>
            ))}
            {visiblePreparableBacklog.length > 0 ? (
              <div className={styles.prepareList}>
                <div className={styles.prepareHeader}>
                  <strong>Preparar desde backlog</strong>
                  <span>{preparableBacklog.length} UNREFINED</span>
                </div>
                {visiblePreparableBacklog.map((item) => (
                  <div className={styles.prepareItem} key={item.id}>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.type} · prioridad {item.priority}</small>
                    </span>
                    <Button onClick={() => onMarkReady(item)} size="sm" variant="secondary">
                      Marcar READY
                    </Button>
                  </div>
                ))}
                {preparableBacklog.length > visiblePreparableBacklog.length ? (
                  <p className={styles.muted}>{preparableBacklog.length - visiblePreparableBacklog.length} items más disponibles en Backlog.</p>
                ) : null}
              </div>
            ) : null}
            {nonReadyCount > preparableBacklog.length ? <p className={styles.muted}>{nonReadyCount - preparableBacklog.length} items ya están reservados, archivados o fuera del selector.</p> : null}
            <Button onClick={onAdd} variant="secondary" disabled={selectedCount === 0}>
              {selectedCount > 0 ? `Agregar ${selectedCount} cards al sprint` : "Agregar cards al sprint"}
            </Button>
            <Button onClick={() => onStart(selectedSprint)} variant="primary" disabled={!canOpenSelectedSprint}>
              Abrir sprint
            </Button>
            {selectedSprint.items.length === 0 ? <p className={styles.muted}>Agrega al menos una card antes de abrir el sprint.</p> : null}
            {activeSprint && activeSprint.id !== selectedSprint.id ? <p className={styles.muted}>Ya existe sprint activo: {activeSprint.name}</p> : null}
            <Button onClick={() => onCancel(selectedSprint)} variant="secondary">
              Cancelar sprint
            </Button>
          </>
        ) : null}
        {selectedSprint?.status === "ACTIVE" ? (
          <div className={styles.emptyAction}>
            <strong>Sprint abierto.</strong>
            <p>El backlog ya está reservado; mueve las cards en el board.</p>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}

function RealSprintBoard({
  onBoardAction,
  onMoveCard,
  onOpenCard,
  sprint,
}: {
  onBoardAction(result: { title: string; text: string; tone: "info" | "success" | "warning" | "danger" }): void;
  onMoveCard(cardId: string, status: ScrumStatus, order?: number): { ok: boolean; title: string; text: string; tone: "info" | "success" | "warning" | "danger"; card?: ScrumCardRecord };
  onOpenCard(card: ScrumCardRecord): void;
  sprint: ProjectSprint;
}) {
  const cards = sprint.items.map(sprintItemToScrumCard);
  const columns: ScrumBoardColumn[] = sprintStatusOptions.map((option) => ({
    cards: cards.filter((card) => card.status === option.value),
    description: option.description,
    status: option.value,
    title: option.label,
  }));

  return (
    <div className={styles.sharedBoard} data-sprint-status={sprint.status}>
      <SharedScrumBoard
        columns={columns}
        onAction={onBoardAction}
        onMoveCard={onMoveCard}
        onViewCard={onOpenCard}
        statusOptions={sprintStatusOptions}
      />
    </div>
  );
}

function SprintCardDetailModal({
  backlogItem,
  item,
  onOpenChange,
  open,
}: {
  backlogItem: ProjectBacklogItem | null;
  item: ProjectSprintItem | null;
  onOpenChange(open: boolean): void;
  open: boolean;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalOverlay />
      <ModalContent size="lg" scrollable>
        <ModalHeader
          action={<ModalCloseButton />}
          title={item?.title ?? "Card"}
          description={item ? `${item.type} · ${boardLabels[item.boardStatus]} · v${item.version}` : undefined}
        />
        <ModalBody className={styles.detailBody}>
          {item ? (
            <>
              <section className={styles.detailSection}>
                <span>Descripcion</span>
                <p>{item.description || "Sin descripcion."}</p>
              </section>
              <div className={styles.detailGrid}>
                <DetailMetric label="Prioridad" value={String(item.priority)} />
                <DetailMetric label="Estimate" value={formatEstimate(item.estimate)} />
                <DetailMetric label="Estado board" value={boardLabels[item.boardStatus]} />
                <DetailMetric label="Backlog version" value={String(item.sourceBacklogVersion)} />
              </div>
              {backlogItem?.acceptanceCriteria.length ? (
                <section className={styles.detailSection}>
                  <span>Criterios de aceptacion</span>
                  <ul>
                    {backlogItem.acceptanceCriteria.map((criterion) => (
                      <li key={criterion}>{criterion}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
              <section className={styles.detailSection}>
                <span>Trazabilidad</span>
                <p>{backlogItem ? `${backlogItem.milestoneTitle} · ${backlogItem.epicTitle}` : "Backlog fuente no disponible en la respuesta actual."}</p>
              </section>
            </>
          ) : null}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

function DetailMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.detailMetric}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function sprintItemToScrumCard(item: ProjectSprintItem): ScrumCardRecord {
  return {
    createdAt: item.createdAt ?? new Date().toISOString(),
    description: item.description,
    estimate: parseEstimateValue(item.estimate),
    id: item.id,
    order: item.order,
    owner: item.updatedBy,
    priority: priorityToScrumPriority(item.priority),
    projectId: item.projectId,
    status: boardToScrumStatus(item.boardStatus),
    title: item.title,
  };
}

function boardToScrumStatus(status: ProjectSprintBoardStatus): ScrumStatus {
  if (status === "TO_DO") return "todo";
  if (status === "IN_PROGRESS") return "inProgress";
  if (status === "REVIEW") return "review";
  if (status === "BLOCKED") return "blocked";
  return "done";
}

function scrumToBoardStatus(status: ScrumStatus): ProjectSprintBoardStatus | null {
  if (status === "todo") return "TO_DO";
  if (status === "inProgress") return "IN_PROGRESS";
  if (status === "review") return "REVIEW";
  if (status === "blocked") return "BLOCKED";
  if (status === "done") return "DONE";
  return null;
}

function priorityToScrumPriority(priority: number): ScrumPriority {
  if (priority <= 1) return "high";
  if (priority <= 3) return "medium";
  return "low";
}

function parseEstimateValue(estimate: Record<string, unknown>) {
  const value = estimate.value;
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function formatEstimate(estimate: Record<string, unknown>) {
  const value = parseEstimateValue(estimate);
  const unit = typeof estimate.unit === "string" ? estimate.unit : "POINTS";
  return value ? `${value} ${unit.toLowerCase()}` : "Sin estimate";
}

function resolveSelectedSprint(sprints: ProjectSprint[], selectedId: string) {
  return sprints.find((sprint) => sprint.id === selectedId) ?? sprints.find((sprint) => sprint.status === "ACTIVE") ?? sprints.find((sprint) => sprint.status === "PLANNING") ?? sprints[0];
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
