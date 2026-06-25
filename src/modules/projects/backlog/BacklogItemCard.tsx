import { useState } from "react";
import type {
  ProjectBacklogItem,
  ProjectBacklogItemStatus,
  ProjectBacklogItemType,
  ProjectMembership,
  ProjectSprint,
} from "@/services/api/api-contracts";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/modal";
import { BacklogStatusBadge } from "./BacklogStatusBadge";
import { BacklogTraceability } from "./BacklogTraceability";
import styles from "./ProjectBacklogPage.module.css";

export type BacklogViewMode = "list" | "cards";

export function BacklogItemCard({
  assignableMembers,
  item,
  onArchive,
  onMoveDown,
  onMoveUp,
  onUpdate,
  planningSprints,
  viewMode,
}: {
  assignableMembers: ProjectMembership[];
  item: ProjectBacklogItem;
  onArchive(item: ProjectBacklogItem): void;
  onMoveDown(item: ProjectBacklogItem): void;
  onMoveUp(item: ProjectBacklogItem): void;
  onUpdate(
    item: ProjectBacklogItem,
    payload: Record<string, unknown>,
    sprintId?: string,
  ): void;
  planningSprints: ProjectSprint[];
  viewMode: BacklogViewMode;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [assigneeId, setAssigneeId] = useState(item.assigneeId ?? "");
  const [priority, setPriority] = useState(String(item.priority));
  const [type, setType] = useState<ProjectBacklogItemType>(item.type);
  const [status, setStatus] = useState<ProjectBacklogItemStatus>(item.status);
  const currentPlanningSprint = planningSprints.find((sprint) =>
    sprint.items.some((sprintItem) => sprintItem.backlogItemId === item.id),
  );
  const [sprintId, setSprintId] = useState(currentPlanningSprint?.id ?? "");
  const [estimateUnit, setEstimateUnit] = useState(
    String(item.estimate.unit ?? "POINTS"),
  );
  const [estimateValue, setEstimateValue] = useState(
    String(item.estimate.value ?? ""),
  );
  const assigneeLabel = formatAssignee(item.assigneeId, assignableMembers);

  function save() {
    onUpdate(
      item,
      {
        expectedVersion: item.version,
        title,
        description,
        assigneeId: assigneeId || undefined,
        priority: Number(priority),
        type,
        status,
        estimate: {
          unit: estimateUnit,
          value:
            estimateUnit === "T_SHIRT" ? estimateValue : Number(estimateValue),
        },
      },
      sprintId || undefined,
    );
  }

  return (
    <article
      className={styles.itemCard}
      data-epic-tone={epicTone(item.epicKey)}
      data-testid="backlog-item-card"
      data-view={viewMode}
    >
      <button
        aria-label={`Abrir backlog item ${item.title}`}
        className={styles.itemCardButton}
        onClick={() => setOpen(true)}
        type="button"
      >
        <span className={styles.compactIssueCopy}>
          <span className={styles.epicPill} title={item.epicTitle}>
            {item.epicTitle}
          </span>
          <strong>{item.title}</strong>
          <span>{item.description}</span>
        </span>
        <span className={styles.compactIssueMeta}>
          <span className={styles.assigneePill}>{assigneeLabel}</span>
          {currentPlanningSprint ? (
            <span className={styles.sprintPill}>{currentPlanningSprint.name}</span>
          ) : null}
          <span
            className={styles.priorityPill}
            data-priority={priorityLevel(item.priority)}
          >
            P{item.priority}
          </span>
        </span>
      </button>
      <FormModal
        description={`${item.milestoneTitle} · ${item.epicTitle}`}
        footer={
          <div className={styles.modalFooterActions}>
            <Button
              className={styles.modalDangerAction}
              onClick={() => onArchive(item)}
              size="sm"
              variant="danger"
            >
              Archivar
            </Button>
            <Button onClick={() => onMoveUp(item)} size="sm">
              Subir
            </Button>
            <Button onClick={() => onMoveDown(item)} size="sm">
              Bajar
            </Button>
            <Button onClick={save} size="sm" variant="primary">
              Guardar cambios
            </Button>
          </div>
        }
        onOpenChange={setOpen}
        open={open}
        scrollable
        size="lg"
        title={item.title}
      >
        <div
          className={styles.modalContent}
          data-epic-tone={epicTone(item.epicKey)}
        >
          <section className={styles.modalSummary}>
            <div>
              <span className={styles.modalEyebrow}>Backlog item</span>
              <p>{description}</p>
            </div>
            <div className={styles.modalSummaryBadges}>
              <span className={styles.epicPill} title={item.epicTitle}>
                {item.epicTitle}
              </span>
              <span className={styles.typePill} data-type={item.type}>
                {formatType(item.type)}
              </span>
              <span
                className={styles.priorityPill}
                data-priority={priorityLevel(item.priority)}
              >
                P{item.priority}
              </span>
              <span className={styles.assigneePill}>
                {formatAssignee(assigneeId, assignableMembers)}
              </span>
              {currentPlanningSprint ? (
                <span className={styles.sprintPill}>{currentPlanningSprint.name}</span>
              ) : null}
              <BacklogStatusBadge status={item.status} />
            </div>
          </section>

          <div className={styles.modalLayout}>
            <section className={styles.modalPanel}>
              <div className={styles.modalSectionHeader}>
                <span>Contenido</span>
                <small>Nombre y definicion operativa</small>
              </div>
              <div className={styles.modalContentFields}>
                <label className={styles.modalField}>
                  <span>Titulo</span>
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                  />
                </label>
                <label className={styles.modalField}>
                  <span>Descripcion</span>
                  <textarea
                    rows={7}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </label>
              </div>
            </section>

            <aside className={styles.modalPanel}>
              <div className={styles.modalSectionHeader}>
                <span>Propiedades</span>
                <small>Refinamiento y estimacion</small>
              </div>
              <div className={styles.modalPropertyGrid}>
                <label className={styles.modalField}>
                  <span>Responsable</span>
                  <select
                    value={assigneeId}
                    onChange={(event) => setAssigneeId(event.target.value)}
                  >
                    <option value="">Sin responsable</option>
                    {assignableMembers.map((member) => (
                      <option key={member.id} value={memberAssigneeValue(member)}>
                        {member.displayName} · {formatMembershipRole(member.role)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.modalField}>
                  <span>Sprint abierto</span>
                  <select
                    disabled={planningSprints.length === 0}
                    value={sprintId}
                    onChange={(event) => setSprintId(event.target.value)}
                  >
                    <option value="">
                      {planningSprints.length > 0
                        ? "Sin sprint"
                        : "No hay sprint en planning"}
                    </option>
                    {planningSprints.map((sprint) => (
                      <option key={sprint.id} value={sprint.id}>
                        {sprint.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.modalField}>
                  <span>Tipo</span>
                  <select
                    value={type}
                    onChange={(event) =>
                      setType(event.target.value as ProjectBacklogItemType)
                    }
                  >
                    <option value="STORY">Story</option>
                    <option value="TASK">Task</option>
                    <option value="BUG">Bug</option>
                    <option value="SPIKE">Spike</option>
                    <option value="ENABLER">Enabler</option>
                  </select>
                </label>
                <label className={styles.modalField}>
                  <span>Prioridad</span>
                  <input
                    min={0}
                    type="number"
                    value={priority}
                    onChange={(event) => setPriority(event.target.value)}
                  />
                </label>
                <label className={styles.modalField}>
                  <span>Status</span>
                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as ProjectBacklogItemStatus)
                    }
                  >
                    <option value="UNREFINED">Sin refinar</option>
                    <option value="READY">Ready</option>
                    {item.status === "SELECTED_FOR_SPRINT" ? (
                      <option value="SELECTED_FOR_SPRINT">
                        Reservado Sprint
                      </option>
                    ) : null}
                  </select>
                </label>
                <label className={styles.modalField}>
                  <span>Estimate unidad</span>
                  <select
                    value={estimateUnit}
                    onChange={(event) => setEstimateUnit(event.target.value)}
                  >
                    <option value="POINTS">Points</option>
                    <option value="IDEAL_DAYS">Ideal days</option>
                    <option value="T_SHIRT">T-shirt</option>
                  </select>
                </label>
                <label className={styles.modalField}>
                  <span>Estimate valor</span>
                  <input
                    value={estimateValue}
                    onChange={(event) => setEstimateValue(event.target.value)}
                  />
                </label>
              </div>
            </aside>
          </div>

          <section className={styles.modalTraceabilityPanel}>
            <div className={styles.modalSectionHeader}>
              <span>Trazabilidad</span>
              <small>Origen auditable desde roadmap activo</small>
            </div>
            <BacklogTraceability item={item} />
          </section>
        </div>
      </FormModal>
    </article>
  );
}

function formatType(type: ProjectBacklogItemType) {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

function formatAssignee(
  assigneeId: string | undefined,
  members: ProjectMembership[],
) {
  if (!assigneeId) return "Sin responsable";
  const member = members.find(
    (candidate) =>
      candidate.id === assigneeId || candidate.userId === assigneeId,
  );
  return member?.displayName ?? `Responsable ${assigneeId}`;
}

function memberAssigneeValue(member: ProjectMembership) {
  return member.userId ?? member.id;
}

function formatMembershipRole(role: ProjectMembership["role"]) {
  return role.replaceAll("_", " ").toLowerCase();
}

function priorityLevel(priority: number) {
  if (priority <= 2) return "high";
  if (priority <= 6) return "medium";
  return "low";
}

function epicTone(epicKey: string) {
  let hash = 0;
  for (const char of epicKey) {
    hash = (hash + char.charCodeAt(0)) % 12;
  }
  return String(hash);
}
