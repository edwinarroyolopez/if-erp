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
  { id: "motion-language", label: "Motion Language", group: "FOUNDATIONS", keywords: ["motion", "duration", "easing", "alive interface"] },
  { id: "brand", label: "Brand", group: "FOUNDATIONS", keywords: ["logo", "brand mark", "palette"] },
  { id: "interaction-states", label: "Interaction States", group: "COMPONENTS", keywords: ["hover", "press", "focus", "selected"] },
  { id: "buttons", label: "Buttons", group: "COMPONENTS", keywords: ["button", "cta", "icon button"] },
  { id: "badges", label: "Badges", group: "COMPONENTS", keywords: ["badge", "status", "pill"] },
  { id: "cards", label: "Cards", group: "COMPONENTS", keywords: ["card", "surface", "card head"] },
  { id: "metrics", label: "Metrics", group: "COMPONENTS", keywords: ["metric card", "trend", "kpi"] },
  { id: "navigation", label: "Navigation", group: "COMPONENTS", keywords: ["sidebar", "topbar", "breadcrumb", "search"] },
  { id: "app-shell", label: "App Shell", group: "COMPONENTS", keywords: ["shell", "layout", "mobile nav"] },
  { id: "form-primitives", label: "Form Primitives", group: "COMPONENTS", keywords: ["field", "form", "label", "error"] },
  { id: "inputs", label: "Inputs", group: "COMPONENTS", keywords: ["text input", "prefix", "suffix", "readonly"] },
  { id: "textareas", label: "Textareas", group: "COMPONENTS", keywords: ["textarea", "notes", "multiline"] },
  { id: "selects", label: "Selects", group: "COMPONENTS", keywords: ["select", "native", "fallback"] },
  { id: "selection-controls", label: "Selection Controls", group: "COMPONENTS", keywords: ["checkbox", "mixed", "readonly", "selection"] },
  { id: "lists", label: "Lists", group: "COMPONENTS", keywords: ["list", "selectable list", "rows"] },
  { id: "operational-rows", label: "Operational Rows", group: "COMPONENTS", keywords: ["operational", "metadata", "actions"] },
  { id: "modals", label: "Modals", group: "COMPONENTS", keywords: ["modal", "dialog", "confirm", "form modal"] },
  { id: "empty-states", label: "Empty States", group: "COMPONENTS", keywords: ["empty", "empty state", "placeholder", "error"] },
  { id: "tables-progress", label: "Tables & Progress", group: "COMPONENTS", keywords: ["table", "project row", "progress"] },
  { id: "assessment-components", label: "Assessment Components", group: "PATTERNS", keywords: ["score", "criteria", "tabs"] },
  { id: "roadmap", label: "Roadmap", group: "PATTERNS", keywords: ["timeline", "30 90 180 365"] },
  { id: "architecture-diagram", label: "Architecture Diagram", group: "PATTERNS", keywords: ["architecture", "nodes", "event bus"] },
  { id: "flow", label: "Flow", group: "PATTERNS", keywords: ["steps", "value stream", "sequence"] },
  { id: "data-model", label: "Data Model", group: "PATTERNS", keywords: ["entity", "model", "schema"] },
  { id: "technical-simulator", label: "Technical Simulator", group: "PATTERNS", keywords: ["terminal", "request", "stepper"] },
  { id: "code-preview", label: "Code Preview", group: "COMPONENTS", keywords: ["code", "tabs", "copy"] },
  { id: "events", label: "Events", group: "PATTERNS", keywords: ["contracts", "event card", "json"] },
  { id: "ai-cards", label: "AI Cards", group: "PATTERNS", keywords: ["ai", "split", "human in the loop"] },
  { id: "kanban", label: "Kanban", group: "PATTERNS", keywords: ["crm", "board", "task"] },
  { id: "drag-and-drop", label: "Drag and Drop", group: "PATTERNS", keywords: ["dnd", "drag", "drop", "keyboard drag"] },
  { id: "scrum-board", label: "Scrum Board", group: "PATTERNS", keywords: ["scrum", "board", "project", "cards", "kanban"] },
  { id: "settings", label: "Settings", group: "COMPONENTS", keywords: ["swatches", "settings row", "theme"] },
  { id: "feedback-states", label: "Feedback States", group: "GUIDANCE", keywords: ["toast", "inline feedback", "loading", "skeleton"] },
  { id: "reduced-motion", label: "Reduced Motion", group: "GUIDANCE", keywords: ["motion reduce", "prefers reduced motion", "accessibility"] },
  { id: "responsive-behavior", label: "Responsive Behavior", group: "GUIDANCE", keywords: ["mobile", "tablet", "desktop"] },
];

export const navigationGroups: NavigationGroup[] = ["FOUNDATIONS", "COMPONENTS", "PATTERNS", "GUIDANCE"];
