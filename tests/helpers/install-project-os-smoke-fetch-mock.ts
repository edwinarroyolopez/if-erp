import { expect, type Page, type Route } from "@playwright/test";
import { buildRoadmapImport } from "./roadmap-fixtures";

export const PROJECT_OS_SMOKE_PROJECT_ID = "project-os-smoke";

type Project = {
  id: string;
  organizationId: string;
  projectKind: "CLIENT" | "INTERNAL";
  key: string;
  name: string;
  description?: string;
  objective?: string;
  status: string;
  health: string;
  accessRoleIds: string[];
  accessPolicyVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

type DocumentPage = {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  slug: string;
  summary?: string;
  bodyMarkdown?: string;
  pageType: string;
  status: "DRAFT" | "IN_REVIEW" | "APPROVED" | "ARCHIVED";
  source: string;
  sortOrder: number;
  version: number;
  checklist: Array<{ id: string; text: string; required: boolean; completed: boolean }>;
  facts: string[];
  assumptions: string[];
  decisions: string[];
  risks: string[];
  openQuestions: string[];
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
};

type Snapshot = {
  id: string;
  organizationId: string;
  projectId: string;
  snapshotKey: string;
  title: string;
  sourcePageIds: string[];
  sourcePageVersions: Record<string, number>;
  approvedDocumentationHash: string;
  contentSummary: string;
  facts: string[];
  assumptions: string[];
  decisions: string[];
  risks: string[];
  openQuestions: string[];
  constraints: string[];
  createdBy: string;
  createdAt: string;
};

type Roadmap = ReturnType<typeof createRoadmapFromImport>;

type BacklogCandidate = {
  roadmapId: string;
  roadmapVersionId: string;
  milestoneId: string;
  milestoneKey: string;
  milestoneTitle: string;
  epicId: string;
  epicKey: string;
  epicTitle: string;
  title: string;
  description: string;
  type: string;
  priority: number;
  estimate: Record<string, unknown>;
  status: "UNREFINED";
  acceptanceCriteria: string[];
  sourceReferences: Record<string, unknown>[];
  traceability: Record<string, unknown>;
  order: number;
  sourceCandidateKey: string;
  alreadyImported: boolean;
};

type BacklogItem = Omit<BacklogCandidate, "alreadyImported" | "status"> & {
  id: string;
  organizationId: string;
  projectId: string;
  status: "UNREFINED" | "READY" | "SELECTED_FOR_SPRINT" | "ARCHIVED";
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
};

type SprintItem = {
  id: string;
  organizationId: string;
  projectId: string;
  sprintId: string;
  backlogItemId: string;
  roadmapId: string;
  roadmapVersionId: string;
  milestoneId: string;
  epicId: string;
  title: string;
  description: string;
  type: string;
  priority: number;
  estimate: Record<string, unknown>;
  boardStatus: string;
  order: number;
  version: number;
  sourceBacklogVersion: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
};

type Sprint = {
  id: string;
  organizationId: string;
  projectId: string;
  name: string;
  goal: string;
  status: string;
  active: boolean;
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  items: SprintItem[];
};

type Membership = {
  id: string;
  organizationId: string;
  projectId: string;
  displayName: string;
  email?: string;
  role: string;
  capacity: number;
  capacityUnit: "HOURS_PER_WEEK";
  status: string;
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
};

export async function installProjectOsSmokeFetchMock(page: Page) {
  const projects: Project[] = [];
  const documentPages: DocumentPage[] = [];
  const snapshots: Snapshot[] = [];
  const roadmaps: Roadmap[] = [];
  const backlogItems: BacklogItem[] = [];
  const sprints: Sprint[] = [];
  const memberships: Membership[] = [];
  const activityEvents: ActivityEvent[] = [];
  const previewTokens = new Set<string>();
  let sequence = 1;

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const apiPath = `${url.pathname}${url.search}`;

    if (apiPath.endsWith("/api/v1/auth/web/refresh") || apiPath.endsWith("/api/v1/auth/web/login")) {
      await fulfillJson(route, { user: baseUser(), accessToken: "access-token-smoke", sessionId: "session-smoke" });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: { sessionId: "session-smoke", sessionKind: "HUMAN", activeOrganizationId: "org-1", readOnly: false },
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/capabilities")) {
      await fulfillJson(route, {
        activeOrganizationId: "org-1",
        readOnly: false,
        moduleCapabilities: [
          "projects.project.read",
          "projects.project.create",
          "projects.activity.read",
          "projects.team.read",
          "projects.team.manage",
        ],
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/organizations/me")) {
      await fulfillJson(route, { items: [{ id: "org-1", key: "flight-automation", name: "Flight Automation LLC", status: "ACTIVE" }] });
      return;
    }
    if (apiPath.endsWith("/api/v1/clients")) {
      await fulfillJson(route, { items: [] });
      return;
    }

    if (apiPath.endsWith("/api/v1/projects") && request.method() === "GET") {
      await fulfillJson(route, { items: projects });
      return;
    }
    if (apiPath.endsWith("/api/v1/projects") && request.method() === "POST") {
      const payload = request.postDataJSON() as Partial<Project> & { name: string };
      expect(payload.key).toBe("automatizacion-ia-fase-11");
      const project: Project = {
        id: PROJECT_OS_SMOKE_PROJECT_ID,
        organizationId: "org-1",
        projectKind: payload.projectKind ?? "INTERNAL",
        key: payload.key ?? "automatizacion-ia-fase-11",
        name: payload.name,
        description: payload.description,
        objective: "Validar Project OS end-to-end.",
        status: "ACTIVE",
        health: "ON_TRACK",
        accessRoleIds: ["role-1"],
        accessPolicyVersion: 1,
        createdBy: "user-1",
        createdAt: now(),
        updatedAt: now(),
      };
      projects.splice(0, projects.length, project);
      addActivity(activityEvent("PROJECT_CREATED", "PROJECT", "Proyecto creado", "Proyecto creado desde UI.", "PROJECT", project.id, project.name, `/projects/${project.id}`));
      await fulfillJson(route, project, 201);
      return;
    }

    const project = projects[0];
    if (apiPath.endsWith("/api/v1/projects/forbidden") || apiPath.includes("/api/v1/projects/forbidden/")) {
      await fulfillJson(route, errorPayload("AUTHZ_DENIED", "Forbidden", "req-smoke-forbidden"), 403, { "x-request-id": "req-smoke-forbidden" });
      return;
    }
    if (project && apiPath.endsWith(`/api/v1/projects/${project.id}`)) {
      await fulfillJson(route, project);
      return;
    }
    if (project && apiPath.endsWith(`/api/v1/projects/${project.id}/readiness`)) {
      await fulfillJson(route, readiness(project, documentPages, snapshots, roadmaps, backlogItems, sprints, memberships));
      return;
    }

    if (!project) {
      await fulfillJson(route, { statusCode: 404, reasonCode: "PROJECT_NOT_CREATED", message: apiPath }, 404);
      return;
    }

    if (apiPath.endsWith(`/api/v1/projects/${project.id}/prompts/documentation-interview`)) {
      await fulfillJson(route, {
        prompt: `# Project Documentation Interview Prompt v1\nInflightOS does not call any AI provider.\nProject: ${project.name}`,
        promptTemplateVersion: "project-documentation-interview-v1",
        contractVersion: "inflight.project.documentation.v1",
        expectedSchemaVersion: "inflight.project.documentation.v1",
        projectContext: { name: project.name, key: project.key, projectKind: project.projectKind },
        instructions: ["copiar prompt", "pegar JSON", "preview", "commit"],
      }, 201);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/document-imports/preview`)) {
      const payload = request.postDataJSON() as { documentImport: { schemaVersion?: string; pages?: Array<{ title: string; slug: string }> } };
      if (payload.documentImport.schemaVersion !== "inflight.project.documentation.v1") {
        await fulfillJson(route, validationError("req-smoke-doc-invalid", "$.schemaVersion"), 400, { "x-request-id": "req-smoke-doc-invalid" });
        return;
      }
      const token = "doc-smoke-preview-token";
      previewTokens.add(token);
      await fulfillJson(route, {
        valid: true,
        previewToken: token,
        contractVersion: "inflight.project.documentation.v1",
        promptTemplateVersion: "project-documentation-interview-v1",
        warnings: [],
        errors: [],
        summary: { pagesToCreate: payload.documentImport.pages?.length ?? 0, checklistItems: 1, facts: 1, assumptions: 0, decisions: 0, risks: 0, openQuestions: 0 },
        pagesToCreate: (payload.documentImport.pages ?? []).map((pageRecord, index) => ({
          clientReference: `page-${index + 1}`,
          title: pageRecord.title,
          slug: pageRecord.slug,
          pageType: "OVERVIEW",
          sortOrder: index,
          checklistCount: 1,
          factsCount: 1,
          assumptionsCount: 0,
          decisionsCount: 0,
          risksCount: 0,
          openQuestionsCount: 0,
          sourceReferenceCount: 1,
          summary: "Preview documental valido.",
        })),
      }, 201);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/document-imports/commit`)) {
      const payload = request.postDataJSON() as { previewToken: string; documentImport: { pages?: Array<Record<string, unknown>> } };
      expect(previewTokens.has(payload.previewToken)).toBeTruthy();
      const created: DocumentPage[] = [];
      for (const inputPage of payload.documentImport.pages ?? []) {
        const slug = String(inputPage.slug);
        let pageRecord = documentPages.find((candidate) => candidate.slug === slug);
        if (!pageRecord) {
          pageRecord = createDocumentPage(project, inputPage, documentPages.length);
          documentPages.push(pageRecord);
          created.push(pageRecord);
        }
      }
      addActivity(activityEvent("DOCUMENTATION_IMPORTED", "DOCUMENTATION", "Documentacion importada", `${created.length} paginas creadas.`, "DOCUMENTATION", project.id, "Documentacion", `/projects/${project.id}/documentation`));
      await fulfillJson(route, { committed: true, sourceImportId: payload.previewToken, summary: { pagesCreated: created.length || documentPages.length, draftPagesCreated: created.length || documentPages.length }, pages: created.length ? created : documentPages }, 201);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/document-pages`) && request.method() === "GET") {
      await fulfillJson(route, { items: documentPages.filter((pageRecord) => pageRecord.status !== "ARCHIVED") });
      return;
    }
    const documentPageMatch = apiPath.match(new RegExp(`/api/v1/projects/${project.id}/document-pages/([^/]+)(?:/(submit-review|approve|archive))?$`));
    if (documentPageMatch) {
      const pageRecord = documentPages.find((candidate) => candidate.id === documentPageMatch[1]);
      if (!pageRecord) {
        await fulfillJson(route, errorPayload("RESOURCE_NOT_FOUND", "Missing", "req-smoke-missing"), 404);
        return;
      }
      const action = documentPageMatch[2];
      if (request.method() === "POST" && action === "submit-review") {
        pageRecord.status = "IN_REVIEW";
        pageRecord.version += 1;
      }
      if (request.method() === "POST" && action === "approve") {
        pageRecord.status = "APPROVED";
        pageRecord.version += 1;
        addActivity(activityEvent("DOCUMENT_PAGE_APPROVED", "DOCUMENTATION", "Pagina documental aprobada", pageRecord.title, "DOCUMENT_PAGE", pageRecord.id, pageRecord.title, `/projects/${project.id}/documentation`));
      }
      await fulfillJson(route, pageRecord, request.method() === "POST" ? 201 : 200);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/context-snapshots`) && request.method() === "GET") {
      await fulfillJson(route, { items: snapshots });
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/context-snapshots`) && request.method() === "POST") {
      const approved = documentPages.filter((pageRecord) => pageRecord.status === "APPROVED");
      const snapshot = snapshots[0] ?? createSnapshot(project, approved);
      if (snapshots.length === 0) snapshots.push(snapshot);
      addActivity(activityEvent("CONTEXT_SNAPSHOT_CREATED", "SNAPSHOT", "Snapshot creado", snapshot.snapshotKey, "CONTEXT_SNAPSHOT", snapshot.id, snapshot.snapshotKey, `/projects/${project.id}/documentation`));
      await fulfillJson(route, snapshot, 201);
      return;
    }

    if (apiPath.endsWith(`/api/v1/projects/${project.id}/prompts/roadmap`)) {
      const payload = request.postDataJSON() as { snapshotId: string };
      expect(payload.snapshotId).toBe(snapshots[0]?.id);
      await fulfillJson(route, {
        prompt: `# Project Roadmap Prompt v1\nInflightOS does not call any AI provider.\nProject: ${project.name}`,
        promptTemplateVersion: "project-roadmap-generation-v1",
        contractVersion: "inflight.project.roadmap.v1",
        expectedSchemaVersion: "inflight.project.roadmap.v1",
        snapshot: snapshots[0],
        instructions: ["copiar prompt", "pegar JSON", "preview", "commit"],
      }, 201);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/roadmaps`) && request.method() === "GET") {
      await fulfillJson(route, { items: roadmaps });
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/roadmap-imports/preview`)) {
      const payload = request.postDataJSON() as { roadmapImport: ReturnType<typeof buildRoadmapImport> };
      if (payload.roadmapImport.schemaVersion !== "inflight.project.roadmap.v1") {
        await fulfillJson(route, validationError("req-smoke-roadmap-invalid", "$.schemaVersion"), 400, { "x-request-id": "req-smoke-roadmap-invalid" });
        return;
      }
      const token = "roadmap-smoke-preview-token";
      previewTokens.add(token);
      await fulfillJson(route, createRoadmapPreview(payload.roadmapImport, token), 201);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/roadmap-imports/commit`)) {
      const payload = request.postDataJSON() as { roadmapImport: ReturnType<typeof buildRoadmapImport>; previewToken: string };
      expect(previewTokens.has(payload.previewToken)).toBeTruthy();
      let roadmap = roadmaps[0];
      if (!roadmap) {
        roadmap = createRoadmapFromImport(project, snapshots[0], payload.roadmapImport);
        roadmaps.push(roadmap);
      }
      addActivity(activityEvent("ROADMAP_IMPORTED", "ROADMAP", "Roadmap importado", roadmap.title, "ROADMAP", roadmap.id, roadmap.title, `/projects/${project.id}/roadmap`));
      await fulfillJson(route, roadmap, 201);
      return;
    }
    const roadmapActivateMatch = apiPath.match(new RegExp(`/api/v1/projects/${project.id}/roadmaps/([^/]+)/activate$`));
    if (roadmapActivateMatch) {
      const roadmap = roadmaps.find((candidate) => candidate.id === roadmapActivateMatch[1]);
      if (roadmap) {
        roadmap.status = "ACTIVE";
        roadmap.activeVersionId = roadmap.latestVersionId;
        roadmap.activeVersion = roadmap.versions[0];
        roadmap.activeVersion.status = "ACTIVE";
        addActivity(activityEvent("ROADMAP_ACTIVATED", "ROADMAP", "Roadmap activado", roadmap.title, "ROADMAP", roadmap.id, roadmap.title, `/projects/${project.id}/roadmap`));
        await fulfillJson(route, roadmap, 201);
        return;
      }
    }

    if (apiPath.endsWith(`/api/v1/projects/${project.id}/backlog`) && request.method() === "GET") {
      await fulfillJson(route, { activeRoadmap: roadmaps.find((item) => item.status === "ACTIVE"), items: backlogItems.filter((item) => item.status !== "ARCHIVED") });
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/backlog/import-from-roadmap/preview`)) {
      await fulfillJson(route, createBacklogPreview(roadmaps[0], backlogItems), 201);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/backlog/import-from-roadmap/commit`)) {
      const created: BacklogItem[] = [];
      for (const candidate of createBacklogPreview(roadmaps[0], backlogItems).candidates) {
        if (!backlogItems.some((item) => item.sourceCandidateKey === candidate.sourceCandidateKey)) {
          const item = createBacklogItem(project, candidate, backlogItems.length);
          backlogItems.push(item);
          created.push(item);
        }
      }
      addActivity(activityEvent("BACKLOG_IMPORTED", "BACKLOG", "Backlog importado", `${created.length} creados.`, "BACKLOG", project.id, "Backlog", `/projects/${project.id}/backlog`));
      await fulfillJson(route, { committed: true, created, skipped: [], items: backlogItems, summary: { created: created.length, skipped: backlogItems.length - created.length } }, 201);
      return;
    }
    const backlogMatch = apiPath.match(new RegExp(`/api/v1/projects/${project.id}/backlog/([^/]+)(?:/(archive))?$`));
    if (backlogMatch && request.method() === "PATCH") {
      const item = backlogItems.find((candidate) => candidate.id === backlogMatch[1]);
      const payload = request.postDataJSON() as Partial<BacklogItem> & { expectedVersion: number };
      if (payload.title === "Provocar error") {
        await fulfillJson(route, errorPayload("RESOURCE_STATE_CONFLICT", "Backlog item version conflict", "req-smoke-backlog-error"), 409, { "x-request-id": "req-smoke-backlog-error" });
        return;
      }
      if (item) {
        const { expectedVersion, ...updates } = payload;
        void expectedVersion;
        Object.assign(item, updates, { version: item.version + 1, updatedAt: now() });
        addActivity(activityEvent("BACKLOG_ITEM_UPDATED", "BACKLOG", "Backlog actualizado", item.title, "BACKLOG_ITEM", item.id, item.title, `/projects/${project.id}/backlog`));
        await fulfillJson(route, item);
        return;
      }
    }

    if (apiPath.endsWith(`/api/v1/projects/${project.id}/sprints`) && request.method() === "GET") {
      await fulfillJson(route, { items: sprints });
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/sprints`) && request.method() === "POST") {
      const payload = request.postDataJSON() as { name: string; goal?: string };
      const sprint = createSprint(project, payload.name, payload.goal ?? "");
      sprints.unshift(sprint);
      addActivity(activityEvent("SPRINT_CREATED", "SCRUM", "Sprint creado", sprint.name, "SPRINT", sprint.id, sprint.name, `/projects/${project.id}/scrum`));
      await fulfillJson(route, sprint, 201);
      return;
    }
    const sprintMatch = apiPath.match(new RegExp(`/api/v1/projects/${project.id}/sprints/([^/]+)(?:/([^/]+))?$`));
    if (sprintMatch) {
      const sprint = sprints.find((candidate) => candidate.id === sprintMatch[1]);
      const action = sprintMatch[2];
      if (sprint && action === "add-items") {
        const payload = request.postDataJSON() as { backlogItemIds: string[] };
        for (const backlogItemId of payload.backlogItemIds) {
          const backlogItem = backlogItems.find((item) => item.id === backlogItemId);
          if (backlogItem) sprint.items.push(createSprintItem(sprint, backlogItem));
        }
        sprint.version += 1;
        addActivity(activityEvent("SPRINT_ITEMS_ADDED", "SCRUM", "Items agregados", sprint.name, "SPRINT", sprint.id, sprint.name, `/projects/${project.id}/scrum`));
        await fulfillJson(route, sprint, 201);
        return;
      }
      if (sprint && action === "start") {
        sprint.status = "ACTIVE";
        sprint.active = true;
        sprint.version += 1;
        addActivity(activityEvent("SPRINT_STARTED", "SCRUM", "Sprint iniciado", sprint.name, "SPRINT", sprint.id, sprint.name, `/projects/${project.id}/scrum`));
        await fulfillJson(route, sprint, 201);
        return;
      }
      if (sprint && action === "board-move") {
        const payload = request.postDataJSON() as { itemId: string; toStatus: string };
        const item = sprint.items.find((candidate) => candidate.id === payload.itemId);
        if (item && payload.toStatus === "BLOCKED") {
          await fulfillJson(route, errorPayload("RESOURCE_STATE_CONFLICT", "Sprint item version conflict", "req-smoke-scrum-error"), 409, { "x-request-id": "req-smoke-scrum-error" });
          return;
        }
        if (item) {
          item.boardStatus = payload.toStatus;
          item.version += 1;
        }
        addActivity(activityEvent("SPRINT_BOARD_MOVED", "SCRUM", "Card movida en Scrum", sprint.name, "SPRINT_ITEM", item?.id ?? sprint.id, item?.title ?? sprint.name, `/projects/${project.id}/scrum`));
        await fulfillJson(route, sprint, 201);
        return;
      }
      if (sprint && action === "complete") {
        sprint.status = "COMPLETED";
        sprint.active = false;
        sprint.version += 1;
        addActivity(activityEvent("SPRINT_COMPLETED", "SCRUM", "Sprint completado", sprint.name, "SPRINT", sprint.id, sprint.name, `/projects/${project.id}/scrum`));
        await fulfillJson(route, sprint, 201);
        return;
      }
    }

    if (apiPath.endsWith(`/api/v1/projects/${project.id}/activity`) || apiPath.includes(`/api/v1/projects/${project.id}/activity?`)) {
      const type = url.searchParams.get("type");
      const resourceKind = url.searchParams.get("resourceKind");
      let items = [...activityEvents].reverse();
      if (type) items = items.filter((event) => event.type === type);
      if (resourceKind) items = items.filter((event) => event.resource.kind === resourceKind);
      await fulfillJson(route, { items, nextCursor: undefined });
      return;
    }

    if (apiPath.endsWith(`/api/v1/projects/${project.id}/team`) && request.method() === "GET") {
      await fulfillJson(route, { items: memberships, capacityUnit: "HOURS_PER_WEEK", activeCapacity: activeCapacity(memberships) });
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${project.id}/team`) && request.method() === "POST") {
      const payload = request.postDataJSON() as Partial<Membership> & { displayName: string; role: string; capacity: number };
      const membership = createMembership(project, payload, sequence++);
      memberships.unshift(membership);
      addActivity(activityEvent("TEAM_MEMBER_CREATED", "TEAM", "Miembro de equipo creado", membership.displayName, "TEAM_MEMBER", membership.id, membership.displayName, `/projects/${project.id}/team`));
      await fulfillJson(route, membership, 201);
      return;
    }

    await fulfillJson(route, { statusCode: 500, reasonCode: "UNHANDLED_MOCK", message: apiPath }, 500);
  });

  function addActivity(event: ActivityEvent) {
    activityEvents.push(event);
  }
}

type ActivityEvent = {
  id: string;
  organizationId: string;
  projectId: string;
  type: string;
  category: string;
  title: string;
  summary: string;
  actor: { id: string; displayName: string; email: string };
  occurredAt: string;
  resource: { kind: string; id: string; label: string; href: string };
  relatedResources: Array<{ kind: string; id?: string; label?: string; href?: string }>;
  metadata: Record<string, unknown>;
};

function activityEvent(type: string, category: string, title: string, summary: string, resourceKind: string, resourceId: string, label: string, href: string): ActivityEvent {
  return {
    id: `activity-${type}-${resourceId}-${Date.now()}-${Math.random()}`,
    organizationId: "org-1",
    projectId: PROJECT_OS_SMOKE_PROJECT_ID,
    type,
    category,
    title,
    summary,
    actor: { id: "user-1", displayName: "Ops User", email: "ops@inflightos.test" },
    occurredAt: now(),
    resource: { kind: resourceKind, id: resourceId, label, href },
    relatedResources: [{ kind: "PROJECT", id: PROJECT_OS_SMOKE_PROJECT_ID, label: "Project Hub", href: `/projects/${PROJECT_OS_SMOKE_PROJECT_ID}` }],
    metadata: { auditAction: type.toLowerCase() },
  };
}

function readiness(_project: Project, pages: DocumentPage[], snapshots: Snapshot[], roadmaps: Roadmap[], backlog: BacklogItem[], sprints: Sprint[], memberships: Membership[]) {
  const hasApprovedDocs = pages.some((page) => page.status === "APPROVED");
  const hasSnapshot = snapshots.length > 0;
  const hasRoadmap = roadmaps.some((roadmap) => roadmap.status === "ACTIVE");
  const hasBacklog = backlog.some((item) => item.status === "READY" || item.status === "SELECTED_FOR_SPRINT");
  const hasScrum = sprints.some((sprint) => sprint.status === "COMPLETED" || sprint.status === "ACTIVE");
  const hasTeam = activeCapacity(memberships) > 0;
  if (hasApprovedDocs && hasSnapshot && hasRoadmap && hasBacklog && hasScrum && hasTeam) {
    return {
      status: "READY_TO_START",
      level: "READY_TO_START",
      nextLevel: null,
      progress: 100,
      blockingReasons: [],
      completedSignals: [
        { code: "CONTEXT_SNAPSHOT_READY", message: "Context snapshot ready" },
        { code: "SCRUM_READY", message: "Scrum ready" },
        { code: "MINIMUM_TEAM_READY", message: "Team capacity ready" },
      ],
      nextRecommendedAction: null,
    };
  }
  return {
    status: hasBacklog || hasScrum ? "BACKLOG_READY" : hasRoadmap ? "ROADMAP_READY" : hasApprovedDocs ? "DOCUMENTED" : pages.length > 0 ? "DOCUMENTING" : "EMPTY",
    level: hasBacklog || hasScrum ? "BACKLOG_READY" : hasRoadmap ? "ROADMAP_READY" : hasApprovedDocs ? "DOCUMENTED" : pages.length > 0 ? "DOCUMENTING" : "EMPTY",
    nextLevel: "READY_TO_START",
    progress: hasBacklog ? 85 : hasRoadmap ? 70 : hasApprovedDocs ? 45 : pages.length > 0 ? 25 : 0,
    blockingReasons: [{ code: hasTeam ? "SCRUM_PLANNING_REQUIRED" : "MINIMUM_TEAM_AND_CAPACITY_REQUIRED", message: "Project OS smoke still in progress" }],
    completedSignals: [],
    nextRecommendedAction: { code: "CONTINUE_PROJECT_OS", message: "Continue Project OS flow" },
  };
}

function createDocumentPage(project: Project, inputPage: Record<string, unknown>, order: number): DocumentPage {
  return {
    id: `doc-page-${order + 1}`,
    organizationId: project.organizationId,
    projectId: project.id,
    title: String(inputPage.title),
    slug: String(inputPage.slug),
    summary: String(inputPage.summary ?? ""),
    bodyMarkdown: String(inputPage.bodyMarkdown ?? ""),
    pageType: String(inputPage.pageType ?? "OVERVIEW"),
    status: "DRAFT",
    source: "AI_IMPORT",
    sortOrder: order,
    version: 1,
    checklist: [{ id: "scope-confirmed", text: "Alcance inicial confirmado", required: true, completed: false }],
    facts: ["El flujo usa una IA externa fuera de InflightOS."],
    assumptions: [],
    decisions: [],
    risks: [],
    openQuestions: [],
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: now(),
    updatedAt: now(),
  };
}

function createSnapshot(project: Project, pages: DocumentPage[]): Snapshot {
  return {
    id: "snapshot-smoke-1",
    organizationId: project.organizationId,
    projectId: project.id,
    snapshotKey: "ctx-smoke-approved-hash",
    title: "Contexto aprobado - Smoke",
    sourcePageIds: pages.map((page) => page.id),
    sourcePageVersions: Object.fromEntries(pages.map((page) => [page.id, page.version])),
    approvedDocumentationHash: "1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    contentSummary: "Documentacion aprobada para smoke end-to-end.",
    facts: pages.flatMap((page) => page.facts),
    assumptions: [],
    decisions: [],
    risks: [],
    openQuestions: [],
    constraints: [],
    createdBy: "user-1",
    createdAt: now(),
  };
}

function createRoadmapPreview(roadmapImport: ReturnType<typeof buildRoadmapImport>, previewToken: string) {
  return {
    valid: true,
    previewToken,
    contractVersion: "inflight.project.roadmap.v1",
    promptTemplateVersion: "project-roadmap-generation-v1",
    warnings: [],
    errors: [],
    summary: { milestones: roadmapImport.milestones.length, epics: roadmapImport.epics.length, backlogCandidates: roadmapImport.backlogCandidates.length },
    roadmap: roadmapImport.roadmap,
    milestones: roadmapImport.milestones,
    epics: roadmapImport.epics,
    backlogCandidates: roadmapImport.backlogCandidates,
  };
}

function createRoadmapFromImport(project: Project, snapshot: Snapshot, roadmapImport: ReturnType<typeof buildRoadmapImport>) {
  const version = {
    id: "roadmap-smoke-version-1",
    roadmapId: "roadmap-smoke-1",
    projectId: project.id,
    snapshotId: snapshot.id,
    snapshotKey: snapshot.snapshotKey,
    snapshotHash: snapshot.approvedDocumentationHash,
    title: roadmapImport.roadmap.title,
    versionLabel: roadmapImport.roadmap.versionLabel,
    versionNumber: 1,
    startDate: roadmapImport.roadmap.startDate,
    endDate: roadmapImport.roadmap.endDate,
    status: "DRAFT",
    planningAssumptions: roadmapImport.roadmap.planningAssumptions,
    constraints: roadmapImport.roadmap.constraints,
    horizons: roadmapImport.horizons,
    milestones: roadmapImport.milestones.map((item, index) => ({ ...item, id: `milestone-${index + 1}` })),
    epics: roadmapImport.epics.map((item, index) => ({ ...item, id: `epic-${index + 1}` })),
    backlogCandidates: roadmapImport.backlogCandidates,
    createdAt: now(),
    updatedAt: now(),
  };
  return {
    id: "roadmap-smoke-1",
    organizationId: project.organizationId,
    projectId: project.id,
    title: roadmapImport.roadmap.title,
    status: "DRAFT",
    latestVersionId: version.id,
    activeVersionId: undefined as string | undefined,
    activeVersion: undefined as typeof version | undefined,
    versions: [version],
    createdBy: "user-1",
    createdAt: now(),
    updatedAt: now(),
  };
}

function createBacklogPreview(
  roadmap: Roadmap,
  backlogItems: BacklogItem[],
): {
  valid: boolean;
  previewToken: string;
  roadmapId: string;
  roadmapVersionId: string;
  roadmapVersionLabel: string;
  snapshotId: string;
  warnings: unknown[];
  errors: unknown[];
  summary: { candidates: number; alreadyImported: number; willCreate: number };
  candidates: BacklogCandidate[];
} {
  const version = roadmap.activeVersion ?? roadmap.versions[0];
  const candidates = version.backlogCandidates.map((candidate, index) => {
    const epic = version.epics[index] ?? version.epics[0];
    const milestone = version.milestones[index] ?? version.milestones[0];
    const sourceCandidateKey = String(candidate.key);
    return {
      roadmapId: roadmap.id,
      roadmapVersionId: version.id,
      milestoneId: String(milestone.id),
      milestoneKey: String(milestone.key),
      milestoneTitle: String(milestone.title),
      epicId: String(epic.id),
      epicKey: String(epic.key),
      epicTitle: String(epic.title),
      title: String(candidate.title),
      description: String(candidate.rationale ?? ""),
      type: "STORY",
      priority: index + 1,
      estimate: candidate.estimate as Record<string, unknown>,
      status: "UNREFINED" as const,
      acceptanceCriteria: ["Criterio aceptado"],
      sourceReferences: [{ referenceType: "SNAPSHOT", referenceId: version.snapshotId }],
      traceability: { roadmapId: roadmap.id, roadmapVersionId: version.id, snapshotId: version.snapshotId, sourceCandidateKey },
      order: index,
      sourceCandidateKey,
      alreadyImported: backlogItems.some((item) => item.sourceCandidateKey === sourceCandidateKey),
    };
  });
  return {
    valid: true,
    previewToken: "backlog-smoke-preview-token",
    roadmapId: roadmap.id,
    roadmapVersionId: version.id,
    roadmapVersionLabel: version.versionLabel,
    snapshotId: version.snapshotId,
    warnings: [],
    errors: [],
    summary: { candidates: candidates.length, alreadyImported: candidates.filter((candidate) => candidate.alreadyImported).length, willCreate: candidates.filter((candidate) => !candidate.alreadyImported).length },
    candidates,
  };
}

function createBacklogItem(
  project: Project,
  candidate: BacklogCandidate,
  order: number,
): BacklogItem {
  const { alreadyImported, ...fields } = candidate;
  void alreadyImported;
  return {
    ...fields,
    id: `backlog-${candidate.sourceCandidateKey}`,
    organizationId: project.organizationId,
    projectId: project.id,
    order,
    status: "UNREFINED" as "UNREFINED" | "READY" | "SELECTED_FOR_SPRINT" | "ARCHIVED",
    version: 1,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: now(),
    updatedAt: now(),
  };
}

function createSprint(project: Project, name: string, goal: string): Sprint {
  return {
    id: `sprint-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    organizationId: project.organizationId,
    projectId: project.id,
    name,
    goal,
    status: "PLANNING",
    active: false,
    version: 1,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: now(),
    updatedAt: now(),
    items: [],
  };
}

function createSprintItem(sprint: Sprint, backlogItem: BacklogItem): SprintItem {
  backlogItem.status = "SELECTED_FOR_SPRINT";
  backlogItem.version += 1;
  return {
    id: `sprint-item-${backlogItem.id}`,
    organizationId: backlogItem.organizationId,
    projectId: backlogItem.projectId,
    sprintId: sprint.id,
    backlogItemId: backlogItem.id,
    roadmapId: backlogItem.roadmapId,
    roadmapVersionId: backlogItem.roadmapVersionId,
    milestoneId: backlogItem.milestoneId,
    epicId: backlogItem.epicId,
    title: backlogItem.title,
    description: backlogItem.description,
    type: backlogItem.type,
    priority: backlogItem.priority,
    estimate: backlogItem.estimate,
    boardStatus: "TO_DO",
    order: sprint.items.length,
    version: 1,
    sourceBacklogVersion: backlogItem.version,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: now(),
    updatedAt: now(),
  };
}

function createMembership(
  project: Project,
  payload: Partial<Membership> & {
    displayName: string;
    role: string;
    capacity: number;
  },
  sequence: number,
): Membership {
  return {
    id: `membership-smoke-${sequence}`,
    organizationId: project.organizationId,
    projectId: project.id,
    displayName: payload.displayName,
    email: payload.email,
    role: payload.role,
    capacity: payload.capacity,
    capacityUnit: "HOURS_PER_WEEK",
    status: payload.status ?? "ACTIVE",
    version: 1,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: now(),
    updatedAt: now(),
  };
}

function activeCapacity(memberships: Membership[]) {
  return memberships.filter((membership) => membership.status === "ACTIVE").reduce((total, membership) => total + membership.capacity, 0);
}

function baseUser() {
  return { id: "user-1", email: "ops@inflightos.test", displayName: "Ops User", status: "ACTIVE", sessionVersion: 1, authorizationVersion: 1 };
}

function validationError(requestId: string, path: string) {
  return {
    statusCode: 400,
    reasonCode: "VALIDATION_FAILED",
    message: "Import JSON failed validation",
    requestId,
    metadata: { errors: [{ path, message: "Schema version mismatch." }] },
  };
}

function errorPayload(reasonCode: string, message: string, requestId: string) {
  return { statusCode: reasonCode === "AUTHZ_DENIED" ? 403 : 409, reasonCode, message, requestId };
}

function now() {
  return "2026-06-25T12:00:00.000Z";
}

async function fulfillJson(route: Route, body: unknown, status = 200, headers: Record<string, string> = {}) {
  await route.fulfill({ status, headers, contentType: "application/json", body: JSON.stringify(body) });
}
