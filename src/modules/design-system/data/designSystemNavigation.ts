export type NavigationGroup = "FOUNDATIONS" | "COMPONENTS" | "PATTERNS" | "GUIDANCE";

export type NavigationItem = {
  id: string;
  label: string;
  group: NavigationGroup;
  keywords: string[];
  priority?: boolean;
  count?: number;
};

export const designSystemNavigationItems: NavigationItem[] = [
  { id: "overview", label: "Overview", group: "FOUNDATIONS", keywords: ["hero", "intro", "summary"], priority: true, count: 20 },
  { id: "foundations", label: "Foundations", group: "FOUNDATIONS", keywords: ["tokens", "colors", "spacing", "typography"] },
  { id: "brand", label: "Brand", group: "FOUNDATIONS", keywords: ["logo", "brand mark", "palette"] },
  { id: "buttons", label: "Buttons", group: "COMPONENTS", keywords: ["button", "cta", "icon button"] },
  { id: "badges", label: "Badges", group: "COMPONENTS", keywords: ["badge", "status", "pill"] },
  { id: "cards", label: "Cards", group: "COMPONENTS", keywords: ["card", "surface", "card head"] },
  { id: "metrics", label: "Metrics", group: "COMPONENTS", keywords: ["metric card", "trend", "kpi"] },
  { id: "navigation", label: "Navigation", group: "COMPONENTS", keywords: ["sidebar", "topbar", "breadcrumb", "search"] },
  { id: "app-shell", label: "App Shell", group: "COMPONENTS", keywords: ["shell", "layout", "mobile nav"] },
  { id: "modals", label: "Modals", group: "COMPONENTS", keywords: ["modal", "dialog", "confirm", "form modal"] },
  { id: "empty-states", label: "Empty States", group: "COMPONENTS", keywords: ["empty", "empty state", "placeholder", "error"] },
  { id: "tables-progress", label: "Tables & Progress", group: "COMPONENTS", keywords: ["table", "project row", "progress"] },
  { id: "assessment-components", label: "Assessment Components", group: "PATTERNS", keywords: ["score", "criteria", "tabs"] },
  { id: "roadmap", label: "Roadmap", group: "PATTERNS", keywords: ["timeline", "30 90 180 365"] },
  { id: "architecture-diagram", label: "Architecture Diagram", group: "PATTERNS", keywords: ["architecture", "nodes", "event bus"] },
  { id: "flow", label: "Flow", group: "PATTERNS", keywords: ["steps", "value stream", "sequence"] },
  { id: "data-model", label: "Data Model", group: "PATTERNS", keywords: ["entity", "model", "schema"] },
  { id: "forms", label: "Forms", group: "COMPONENTS", keywords: ["inputs", "select", "checkbox"] },
  { id: "technical-simulator", label: "Technical Simulator", group: "PATTERNS", keywords: ["terminal", "request", "stepper"] },
  { id: "code-preview", label: "Code Preview", group: "COMPONENTS", keywords: ["code", "tabs", "copy"] },
  { id: "events", label: "Events", group: "PATTERNS", keywords: ["contracts", "event card", "json"] },
  { id: "ai-cards", label: "AI Cards", group: "PATTERNS", keywords: ["ai", "split", "human in the loop"] },
  { id: "kanban", label: "Kanban", group: "PATTERNS", keywords: ["crm", "board", "task"] },
  { id: "scrum-board", label: "Scrum Board", group: "PATTERNS", keywords: ["scrum", "board", "project", "cards", "kanban"] },
  { id: "settings", label: "Settings", group: "COMPONENTS", keywords: ["swatches", "settings row", "theme"] },
  { id: "feedback", label: "Feedback", group: "GUIDANCE", keywords: ["toast", "states", "focus"] },
  { id: "responsive-behavior", label: "Responsive Behavior", group: "GUIDANCE", keywords: ["mobile", "tablet", "desktop"] },
];

export const navigationGroups: NavigationGroup[] = ["FOUNDATIONS", "COMPONENTS", "PATTERNS", "GUIDANCE"];
