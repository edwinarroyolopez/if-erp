import { Badge } from "@/components/ui/badge";
import type { BadgeTone } from "@/components/ui/badge";
import type { ProjectDocumentPageStatus } from "@/services/api/api-contracts";

const statusTone: Record<ProjectDocumentPageStatus, BadgeTone> = {
  DRAFT: "neutral",
  IN_REVIEW: "warning",
  APPROVED: "success",
  SUPERSEDED: "info",
  ARCHIVED: "danger",
};

const statusLabel: Record<ProjectDocumentPageStatus, string> = {
  DRAFT: "Borrador",
  IN_REVIEW: "En revisión",
  APPROVED: "Aprobada",
  SUPERSEDED: "Superada",
  ARCHIVED: "Archivada",
};

export function DocumentStatusBadge({ status }: { status: ProjectDocumentPageStatus }) {
  return <Badge tone={statusTone[status]}>{statusLabel[status]}</Badge>;
}
