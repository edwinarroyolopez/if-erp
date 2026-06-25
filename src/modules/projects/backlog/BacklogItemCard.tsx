import { useState } from "react";
import type {
  ProjectBacklogItem,
  ProjectBacklogItemStatus,
  ProjectBacklogItemType,
} from "@/services/api/api-contracts";
import { Button } from "@/components/ui/button";
import { BacklogStatusBadge } from "./BacklogStatusBadge";
import { BacklogTraceability } from "./BacklogTraceability";
import styles from "./ProjectBacklogPage.module.css";

export function BacklogItemCard({
  item,
  onArchive,
  onMoveDown,
  onMoveUp,
  onUpdate,
}: {
  item: ProjectBacklogItem;
  onArchive(item: ProjectBacklogItem): void;
  onMoveDown(item: ProjectBacklogItem): void;
  onMoveUp(item: ProjectBacklogItem): void;
  onUpdate(item: ProjectBacklogItem, payload: Record<string, unknown>): void;
}) {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [priority, setPriority] = useState(String(item.priority));
  const [type, setType] = useState<ProjectBacklogItemType>(item.type);
  const [status, setStatus] = useState<ProjectBacklogItemStatus>(item.status);
  const [estimateUnit, setEstimateUnit] = useState(
    String(item.estimate.unit ?? "POINTS"),
  );
  const [estimateValue, setEstimateValue] = useState(
    String(item.estimate.value ?? ""),
  );

  function save() {
    onUpdate(item, {
      expectedVersion: item.version,
      title,
      description,
      priority: Number(priority),
      type,
      status,
      estimate: {
        unit: estimateUnit,
        value:
          estimateUnit === "T_SHIRT" ? estimateValue : Number(estimateValue),
      },
    });
  }

  return (
    <article className={styles.itemCard} data-testid="backlog-item-card">
      <header className={styles.itemHeader}>
        <div>
          <small>
            {item.milestoneTitle} · {item.epicTitle}
          </small>
          <h4>{item.title}</h4>
        </div>
        <BacklogStatusBadge status={item.status} />
      </header>
      <div className={styles.editGrid}>
        <label>
          Titulo
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label>
          Tipo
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
        <label>
          Prioridad
          <input
            min={0}
            type="number"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          />
        </label>
        <label>
          Status
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ProjectBacklogItemStatus)
            }
          >
            <option value="UNREFINED">Sin refinar</option>
            <option value="READY">Ready</option>
            {item.status === "SELECTED_FOR_SPRINT" ? (
              <option value="SELECTED_FOR_SPRINT">Reservado Sprint</option>
            ) : null}
          </select>
        </label>
        <label>
          Estimate unidad
          <select
            value={estimateUnit}
            onChange={(event) => setEstimateUnit(event.target.value)}
          >
            <option value="POINTS">Points</option>
            <option value="IDEAL_DAYS">Ideal days</option>
            <option value="T_SHIRT">T-shirt</option>
          </select>
        </label>
        <label>
          Estimate valor
          <input
            value={estimateValue}
            onChange={(event) => setEstimateValue(event.target.value)}
          />
        </label>
        <label className={styles.fullWidth}>
          Descripcion
          <textarea
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
      </div>
      <BacklogTraceability item={item} />
      <div className={styles.actions}>
        <Button onClick={save} variant="primary">
          Guardar cambios
        </Button>
        <Button onClick={() => onMoveUp(item)}>Subir</Button>
        <Button onClick={() => onMoveDown(item)}>Bajar</Button>
        <Button onClick={() => onArchive(item)} variant="danger">
          Archivar
        </Button>
      </div>
    </article>
  );
}
