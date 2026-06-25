export type QueryFilters = Record<
  string,
  string | number | boolean | null | undefined
>;

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
  capabilities: () => [...authKeys.all, "capabilities"] as const,
  sessions: () => [...authKeys.all, "sessions"] as const,
};

export const organizationKeys = {
  all: ["organizations"] as const,
  accessible: () => [...organizationKeys.all, "accessible"] as const,
};

export const clientKeys = {
  all: ["clients"] as const,
  list: (organizationId: string, filters: QueryFilters = {}) =>
    [...clientKeys.all, organizationId, filters] as const,
};

export const opportunityKeys = {
  all: ["opportunities"] as const,
  list: (organizationId: string, filters: QueryFilters = {}) =>
    [...opportunityKeys.all, organizationId, filters] as const,
};

export const projectKeys = {
  all: ["projects"] as const,
  list: (organizationId: string, filters: QueryFilters = {}) =>
    [...projectKeys.all, organizationId, filters] as const,
  detail: (projectId: string) =>
    [...projectKeys.all, "detail", projectId] as const,
  readiness: (projectId: string) =>
    [...projectKeys.all, "readiness", projectId] as const,
  documentation: (projectId: string) =>
    [...projectKeys.all, "documentation", projectId] as const,
  documentPages: (projectId: string) =>
    [...projectKeys.all, "document-pages", projectId] as const,
  contextSnapshots: (projectId: string) =>
    [...projectKeys.all, "context-snapshots", projectId] as const,
  roadmap: (projectId: string) =>
    [...projectKeys.all, "roadmap", projectId] as const,
  roadmaps: (projectId: string) =>
    [...projectKeys.all, "roadmaps", projectId] as const,
  backlog: (projectId: string) =>
    [...projectKeys.all, "backlog", projectId] as const,
  sprints: (projectId: string) =>
    [...projectKeys.all, "sprints", projectId] as const,
  activity: (projectId: string, filters: QueryFilters = {}) =>
    [...projectKeys.all, "activity", projectId, filters] as const,
  team: (projectId: string) =>
    [...projectKeys.all, "team", projectId] as const,
  integrations: {
    connectors: {
      list: (projectId: string) =>
        [...projectKeys.all, "integrations", "connectors", projectId] as const,
      detail: (projectId: string, mirrorId: string) =>
        [
          ...projectKeys.all,
          "integrations",
          "connectors",
          projectId,
          mirrorId,
        ] as const,
    },
  },
};

export const missionKeys = {
  all: ["missions"] as const,
  list: (organizationId: string, filters: QueryFilters = {}) =>
    [...missionKeys.all, organizationId, filters] as const,
  detail: (missionId: string) =>
    [...missionKeys.all, "detail", missionId] as const,
};

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (organizationId: string) => [...notificationKeys.all, organizationId] as const,
};

export const mediaBatchKeys = {
  all: ["media-batches"] as const,
  list: (organizationId: string, filters: QueryFilters = {}) =>
    [...mediaBatchKeys.all, organizationId, filters] as const,
};

export const deliverableKeys = {
  all: ["deliverables"] as const,
  list: (organizationId: string, filters: QueryFilters = {}) =>
    [...deliverableKeys.all, organizationId, filters] as const,
};

export const invoiceRequestKeys = {
  all: ["invoice-requests"] as const,
  list: (organizationId: string, filters: QueryFilters = {}) =>
    [...invoiceRequestKeys.all, organizationId, filters] as const,
};

export const accessKeys = {
  all: ["access"] as const,
  permissions: () => [...accessKeys.all, "permissions"] as const,
  roles: (organizationId: string) =>
    [...accessKeys.all, "roles", organizationId] as const,
  assignments: (organizationId: string) =>
    [...accessKeys.all, "assignments", organizationId] as const,
  users: (organizationId: string, filters: QueryFilters = {}) =>
    [...accessKeys.all, "users", organizationId, filters] as const,
};
