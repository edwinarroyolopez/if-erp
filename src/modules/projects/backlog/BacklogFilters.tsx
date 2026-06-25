import type {
  ProjectBacklogItemStatus,
  ProjectBacklogItemType,
} from "@/services/api/api-contracts";
import styles from "./ProjectBacklogPage.module.css";

export type BacklogFiltersValue = {
  status: "ALL" | ProjectBacklogItemStatus;
  type: "ALL" | ProjectBacklogItemType;
};

export function BacklogFilters({
  filters,
  onChange,
}: {
  filters: BacklogFiltersValue;
  onChange(filters: BacklogFiltersValue): void;
}) {
  return (
    <div className={styles.filters} aria-label="Filtros backlog">
      <label>
        Status
        <select
          value={filters.status}
          onChange={(event) =>
            onChange({
              ...filters,
              status: event.target.value as BacklogFiltersValue["status"],
            })
          }
        >
          <option value="ALL">Todos</option>
          <option value="UNREFINED">Sin refinar</option>
          <option value="READY">Ready</option>
          <option value="SELECTED_FOR_SPRINT">Reservado Sprint</option>
        </select>
      </label>
      <label>
        Tipo
        <select
          value={filters.type}
          onChange={(event) =>
            onChange({
              ...filters,
              type: event.target.value as BacklogFiltersValue["type"],
            })
          }
        >
          <option value="ALL">Todos</option>
          <option value="STORY">Story</option>
          <option value="TASK">Task</option>
          <option value="BUG">Bug</option>
          <option value="SPIKE">Spike</option>
          <option value="ENABLER">Enabler</option>
        </select>
      </label>
    </div>
  );
}
