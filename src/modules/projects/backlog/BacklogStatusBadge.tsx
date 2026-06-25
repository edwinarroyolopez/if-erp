import type { ProjectBacklogItemStatus } from "@/services/api/api-contracts";
import { Badge } from "@/components/ui/badge";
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
    <Badge className={styles.statusBadge} data-status={status} tone={statusTone(status)}>
      {labels[status]}
    </Badge>
  );
}

function statusTone(status: ProjectBacklogItemStatus) {
  if (status === "READY") return "success" as const;
  if (status === "SELECTED_FOR_SPRINT") return "info" as const;
  if (status === "ARCHIVED") return "neutral" as const;
  return "neutral" as const;
}
