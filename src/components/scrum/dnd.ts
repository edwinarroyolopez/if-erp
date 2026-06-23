import type { ScrumStatus } from "@/components/scrum/types";

const SCRUM_COLUMN_DROP_PREFIX = "column:";

export function getScrumColumnDropId(status: ScrumStatus) {
  return `${SCRUM_COLUMN_DROP_PREFIX}${status}`;
}

export function parseScrumColumnDropId(value: string | null) {
  if (!value || !value.startsWith(SCRUM_COLUMN_DROP_PREFIX)) {
    return null;
  }

  return value.slice(SCRUM_COLUMN_DROP_PREFIX.length) as ScrumStatus;
}
