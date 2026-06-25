"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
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
} from "../projects.hooks";
import styles from "./ProjectScrumPage.module.css";

const boardStatuses: ProjectSprintBoardStatus[] = [
  "TO_DO",
  "IN_PROGRESS",
  "REVIEW",
  "BLOCKED",
  "DONE",
];

const boardLabels: Record<ProjectSprintBoardStatus, string> = {
  TO_DO: "To Do",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  BLOCKED: "Blocked",
  DONE: "Done",
};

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
  const startSprintMutation = useStartProjectSprint(selectedProjectId);
  const moveItemMutation = useMoveProjectSprintItem(selectedProjectId);
  const completeSprintMutation = useCompleteProjectSprint(selectedProjectId);
  const cancelSprintMutation = useCancelProjectSprint(selectedProjectId);
  const [selectedSprintId, setSelectedSprintId] = useState<string>("");
  const [selectedBacklogIds, setSelectedBacklogIds] = useState<string[]>([]);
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
  const nonReadyCount = backlogQuery.data.items.filter((item) => item.status !== "READY").length;
  const activeSprint = sprints.find((sprint) => sprint.status === "ACTIVE");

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

  function startSprint(sprint: ProjectSprint) {
    startSprintMutation.mutate(sprint.id, {
      onSuccess: () => setFeedback({ tone: "success", title: "Sprint iniciado" }),
      onError: (error) => setFeedback(toFeedback(error, "No se pudo iniciar sprint.")),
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

  function moveItem(item: ProjectSprintItem, toStatus: ProjectSprintBoardStatus, order = 0) {
    if (!selectedSprint) return;
    moveItemMutation.mutate(
      {
        sprintId: selectedSprint.id,
        itemId: item.id,
        toStatus,
        order,
        expectedVersion: item.version,
      },
      {
        onSuccess: () => setFeedback({ tone: "success", title: `Card movida a ${boardLabels[toStatus]}` }),
        onError: (error) => setFeedback(toFeedback(error, "No se pudo mover card.")),
      },
    );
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
            onAdd={addSelectedItems}
            onCancel={cancelSprint}
            onStart={startSprint}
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
              description="Cada movimiento llama al backend con expectedVersion. El fallback accesible usa botones Mover a."
              action={selectedSprint ? <Badge tone="info">{selectedSprint.status}</Badge> : undefined}
            />
            <CardBody>
              {!selectedSprint ? <p className={styles.muted}>Selecciona o crea un sprint.</p> : null}
              {selectedSprint ? <SprintBoard sprint={selectedSprint} onMove={moveItem} /> : null}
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
    </div>
  );
}

function SprintPlanningPanel({
  activeSprint,
  nonReadyCount,
  onAdd,
  onCancel,
  onStart,
  readyBacklog,
  selectedBacklogIds,
  selectedSprint,
  setSelectedBacklogIds,
}: {
  activeSprint?: ProjectSprint;
  nonReadyCount: number;
  onAdd(): void;
  onCancel(sprint: ProjectSprint): void;
  onStart(sprint: ProjectSprint): void;
  readyBacklog: ProjectBacklogItem[];
  selectedBacklogIds: string[];
  selectedSprint?: ProjectSprint;
  setSelectedBacklogIds(ids: string[]): void;
}) {
  return (
    <Card>
      <CardHeader title="Planning" description="Solo backlog READY puede seleccionarse para sprint." />
      <CardBody className={styles.stack}>
        {!selectedSprint ? <p className={styles.muted}>Selecciona un sprint PLANNING para agregar backlog.</p> : null}
        {selectedSprint?.status === "PLANNING" ? (
          <>
            {readyBacklog.length === 0 ? (
              <p className={styles.muted}>No hay backlog READY. Ve a Backlog para refinar items antes de planificar.</p>
            ) : null}
            {nonReadyCount > 0 ? <p className={styles.muted}>{nonReadyCount} items no READY quedan fuera del selector.</p> : null}
            {readyBacklog.map((item) => (
              <label className={styles.readyItem} key={item.id}>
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
            <Button onClick={onAdd} variant="secondary" disabled={selectedBacklogIds.length === 0}>
              Agregar items READY
            </Button>
            <Button onClick={() => onStart(selectedSprint)} variant="primary" disabled={Boolean(activeSprint)}>
              Iniciar sprint
            </Button>
            {activeSprint ? <p className={styles.muted}>Ya existe sprint activo: {activeSprint.name}</p> : null}
            <Button onClick={() => onCancel(selectedSprint)} variant="secondary">
              Cancelar sprint
            </Button>
          </>
        ) : null}
      </CardBody>
    </Card>
  );
}

function SprintBoard({
  onMove,
  sprint,
}: {
  onMove(item: ProjectSprintItem, status: ProjectSprintBoardStatus, order?: number): void;
  sprint: ProjectSprint;
}) {
  return (
    <div className={styles.board}>
      {boardStatuses.map((status) => {
        const items = sprint.items
          .filter((item) => item.boardStatus === status)
          .sort((left, right) => left.order - right.order);
        return (
          <section className={styles.column} data-testid={`sprint-column-${status}`} key={status}>
            <h3>{boardLabels[status]}</h3>
            {items.length === 0 ? <p className={styles.muted}>Sin cards</p> : null}
            {items.map((item) => (
              <article className={styles.card} data-testid={`sprint-card-${item.id}`} key={item.id}>
                <strong>{item.title}</strong>
                <p className={styles.muted}>{item.type} · v{item.version}</p>
                <div className={styles.cardActions}>
                  {boardStatuses
                    .filter((candidate) => candidate !== item.boardStatus)
                    .map((candidate) => (
                      <Button
                        key={candidate}
                        onClick={() => onMove(item, candidate, 0)}
                        size="sm"
                        variant="secondary"
                        disabled={sprint.status !== "ACTIVE"}
                      >
                        Mover a {boardLabels[candidate]}
                      </Button>
                    ))}
                </div>
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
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
