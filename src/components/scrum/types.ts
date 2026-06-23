export type ScrumStatus = "backlog" | "todo" | "inProgress" | "review" | "done";

export type ScrumPriority = "low" | "medium" | "high";

export type ScrumCardRecord = {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: ScrumStatus;
  priority: ScrumPriority;
  owner?: string;
  estimate?: number;
  createdAt: string;
};

export type ScrumProject = {
  id: string;
  name: string;
  client?: string;
  phase?: string;
};

export type ScrumStatusOption = {
  value: ScrumStatus;
  label: string;
};

export const SCRUM_STATUS_OPTIONS: ScrumStatusOption[] = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "inProgress", label: "In Progress" },
  { value: "review", label: "Review" },
  { value: "done", label: "Done" },
];

export const SCRUM_PRIORITY_LABELS: Record<ScrumPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
