export type ScrumStatus = "backlog" | "todo" | "inProgress" | "review" | "blocked" | "done";

export type ScrumPriority = "low" | "medium" | "high";

export type ScrumCardRecord = {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: ScrumStatus;
  order: number;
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
  description: string;
};

export type ScrumBoardColumn = {
  status: ScrumStatus;
  title: string;
  description: string;
  cards: ScrumCardRecord[];
};

export const SCRUM_STATUS_OPTIONS: ScrumStatusOption[] = [
  { value: "backlog", label: "Backlog", description: "Ideas priorizadas listas para entrar al flujo." },
  { value: "todo", label: "Todo", description: "Trabajo comprometido y listo para iniciar." },
  { value: "inProgress", label: "In Progress", description: "Ejecucion activa con owner y foco actual." },
  { value: "review", label: "Review", description: "Validacion funcional, tecnica o de cliente." },
  { value: "done", label: "Done", description: "Trabajo cerrado con continuidad visible." },
];

export const SCRUM_PRIORITY_LABELS: Record<ScrumPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
