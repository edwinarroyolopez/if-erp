import type { BadgeTone } from "@/components/ui/badge/Badge";

export function getStatusTone(status: string): BadgeTone {
  const normalizedStatus = status.toUpperCase();

  if (["ACTIVE", "READY", "APPROVED", "COMPLETED", "DELIVERED", "INGESTED"].includes(normalizedStatus)) {
    return "success";
  }

  if (["PENDING", "PLANNED", "IN_REVIEW", "REQUESTED", "OPEN", "QC", "WAITING_SAMPLE"].includes(normalizedStatus)) {
    return "warning";
  }

  if (["FAILED", "CANCELLED", "REJECTED", "LOST"].includes(normalizedStatus)) {
    return "danger";
  }

  if (["IN_PROGRESS", "PROCESSING", "DRAFT"].includes(normalizedStatus)) {
    return "info";
  }

  return "neutral";
}
