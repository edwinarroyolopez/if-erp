import { type Page, type Route } from "@playwright/test";

export const ACTIVITY_PROJECT_ID = "project-1";

type ActivityEvent = {
  id: string;
  organizationId: string;
  projectId: string;
  type: string;
  category: string;
  title: string;
  summary: string;
  actor: { id: string; displayName?: string; email?: string };
  occurredAt: string;
  resource: { kind: string; id: string; label?: string; href?: string };
  relatedResources: Array<{ kind: string; id?: string; label?: string; href?: string }>;
  metadata: Record<string, unknown>;
};

export async function installActivityFetchMock(page: Page) {
  const events = createActivityEvents();

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const apiPath = `${url.pathname}${url.search}`;

    if (apiPath.endsWith("/api/v1/auth/web/refresh") || apiPath.endsWith("/api/v1/auth/web/login")) {
      await fulfillJson(route, {
        user: baseUser(),
        accessToken: "access-token-activity",
        sessionId: "session-activity",
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: {
          sessionId: "session-activity",
          sessionKind: "HUMAN",
          activeOrganizationId: "org-1",
          readOnly: false,
        },
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/capabilities")) {
      await fulfillJson(route, {
        activeOrganizationId: "org-1",
        readOnly: false,
        moduleCapabilities: ["projects.project.read", "projects.activity.read"],
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/organizations/me")) {
      await fulfillJson(route, {
        items: [{ id: "org-1", key: "flight", name: "Flight", status: "ACTIVE" }],
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/projects")) {
      await fulfillJson(route, { items: [project()] });
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${ACTIVITY_PROJECT_ID}`)) {
      await fulfillJson(route, project());
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${ACTIVITY_PROJECT_ID}/readiness`)) {
      await fulfillJson(route, readiness());
      return;
    }
    if (apiPath.includes(`/api/v1/projects/${ACTIVITY_PROJECT_ID}/activity`)) {
      const type = url.searchParams.get("type");
      const resourceKind = url.searchParams.get("resourceKind");
      const cursor = url.searchParams.get("cursor");
      let filtered = events;
      if (type) filtered = filtered.filter((event) => event.type === type);
      if (resourceKind) filtered = filtered.filter((event) => event.resource.kind === resourceKind);
      if (cursor === "page-2") {
        await fulfillJson(route, { items: filtered.slice(2), nextCursor: undefined });
        return;
      }
      await fulfillJson(route, {
        items: filtered.slice(0, type || resourceKind ? 25 : 2),
        nextCursor: type || resourceKind || filtered.length <= 2 ? undefined : "page-2",
      });
      return;
    }
    if (apiPath.includes("/api/v1/projects/forbidden/activity") || apiPath.endsWith("/api/v1/projects/forbidden")) {
      await fulfillJson(route, {
        statusCode: 403,
        reasonCode: "AUTHZ_DENIED",
        message: "Forbidden",
        requestId: "req-activity-forbidden",
      }, 403, { "x-request-id": "req-activity-forbidden" });
      return;
    }

    await fulfillJson(route, { statusCode: 500, reasonCode: "UNHANDLED_MOCK", message: apiPath }, 500);
  });
}

function createActivityEvents(): ActivityEvent[] {
  return [
    activityEvent("audit-sprint-1", "SPRINT_BOARD_MOVED", "SCRUM", "Card movida en Scrum", "Card movida a DONE.", "SPRINT_ITEM", "Sprint Activity", "/projects/project-1/scrum", { auditAction: "projects.sprint.board_move", boardStatus: "DONE" }, "2026-06-25T15:00:00.000Z"),
    activityEvent("audit-backlog-1", "BACKLOG_IMPORTED", "BACKLOG", "Backlog importado", "Backlog importado: 2 creados, 0 omitidos.", "BACKLOG", "Backlog", "/projects/project-1/backlog", { auditAction: "projects.backlog.import_commit", created: 2, skipped: 0 }, "2026-06-25T14:00:00.000Z"),
    activityEvent("audit-roadmap-1", "ROADMAP_ACTIVATED", "ROADMAP", "Roadmap activado", "Se activo una version del roadmap.", "ROADMAP", "Roadmap Atlas", "/projects/project-1/roadmap", { auditAction: "projects.roadmap.activate", activeVersionId: "roadmap-version-1" }, "2026-06-25T13:00:00.000Z"),
    activityEvent("audit-doc-1", "DOCUMENT_PAGE_APPROVED", "DOCUMENTATION", "Pagina documental aprobada", "Arquitectura", "DOCUMENT_PAGE", "Arquitectura", "/projects/project-1/documentation", { auditAction: "projects.documentation.approve", status: "APPROVED", version: 3 }, "2026-06-25T12:00:00.000Z"),
  ];
}

function activityEvent(
  id: string,
  type: string,
  category: string,
  title: string,
  summary: string,
  resourceKind: string,
  label: string,
  href: string,
  metadata: Record<string, unknown>,
  occurredAt: string,
): ActivityEvent {
  return {
    id,
    organizationId: "org-1",
    projectId: ACTIVITY_PROJECT_ID,
    type,
    category,
    title,
    summary,
    actor: { id: "user-1", displayName: "Owner User", email: "owner@test.dev" },
    occurredAt,
    resource: { kind: resourceKind, id: `${resourceKind.toLowerCase()}-1`, label, href },
    relatedResources: [
      { kind: "PROJECT", id: ACTIVITY_PROJECT_ID, label: "Project Hub", href: `/projects/${ACTIVITY_PROJECT_ID}` },
      { kind: resourceKind, label, href },
    ],
    metadata,
  };
}

function project() {
  return {
    id: ACTIVITY_PROJECT_ID,
    organizationId: "org-1",
    projectKind: "CLIENT",
    key: "ATLAS-001",
    name: "Proyecto Atlas",
    clientId: "client-1",
    status: "ACTIVE",
    health: "ON_TRACK",
    accessRoleIds: ["role-1"],
    accessPolicyVersion: 1,
  };
}

function readiness() {
  return {
    status: "BACKLOG_READY",
    level: "BACKLOG_READY",
    nextLevel: "READY_TO_START",
    progress: 80,
    blockingReasons: [],
    completedSignals: [{ code: "ACTIVITY_VISIBLE", message: "Activity visible" }],
    nextRecommendedAction: { code: "TEAM_CAPACITY", message: "Definir equipo" },
  };
}

function baseUser() {
  return {
    id: "user-1",
    email: "owner@test.dev",
    displayName: "Owner User",
    status: "ACTIVE",
    sessionVersion: 1,
    authorizationVersion: 1,
  };
}

async function fulfillJson(
  route: Route,
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  await route.fulfill({
    status,
    contentType: "application/json",
    headers,
    body: JSON.stringify(body),
  });
}
