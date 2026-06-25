import type { ProjectBacklogItemStatus } from "@/services/api/api-contracts";
import styles from "./ProjectBacklogPage.module.css";

const labels: Record<ProjectBacklogItemStatus, string> = {
  UNREFINED: "Sin refinar",
  READY: "Ready",
  SELECTED_FOR_SPRINT: "Reservado Sprint",
  ARCHIVED: "Archivado",
};

export function BacklogStatusBadge({
  status,
}: {
  status: ProjectBacklogItemStatus;
}) {
  return (
    <span className={styles.statusBadge} data-status={status}>
      {labels[status]}
    </span>
  );
}
