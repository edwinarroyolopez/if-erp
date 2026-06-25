import { type Page, type Route } from "@playwright/test";

export const SCRUM_PROJECT_ID = "project-1";

type BacklogStatus = "READY" | "UNREFINED" | "ARCHIVED" | "SELECTED_FOR_SPRINT";
type BoardStatus = "TO_DO" | "IN_PROGRESS" | "REVIEW" | "BLOCKED" | "DONE";
type SprintStatus = "PLANNING" | "ACTIVE" | "COMPLETED" | "CANCELLED";

type BacklogItem = {
  id: string;
  organizationId: string;
  projectId: string;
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
  type: "STORY" | "TASK";
  priority: number;
  estimate: Record<string, unknown>;
  status: BacklogStatus;
  acceptanceCriteria: string[];
  sourceReferences: Record<string, unknown>[];
  traceability: Record<string, unknown>;
  order: number;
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
  type: "STORY" | "TASK";
  priority: number;
  estimate: Record<string, unknown>;
  boardStatus: BoardStatus;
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
  status: SprintStatus;
  active: boolean;
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  items: SprintItem[];
};

export async function installScrumFetchMock(page: Page) {
  const backlogItems = createBacklogItems();
  const sprints: Sprint[] = [];

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const apiPath = `${url.pathname}${url.search}`;

    if (apiPath.endsWith("/api/v1/auth/web/refresh") || apiPath.endsWith("/api/v1/auth/web/login")) {
      await fulfillJson(route, {
        user: baseUser(),
        accessToken: "access-token-scrum",
        sessionId: "session-scrum",
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: {
          sessionId: "session-scrum",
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
        moduleCapabilities: ["projects.project.read", "projects.sprint.read"],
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
    if (apiPath.endsWith(`/api/v1/projects/${SCRUM_PROJECT_ID}`)) {
      await fulfillJson(route, project());
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${SCRUM_PROJECT_ID}/backlog`) && request.method() === "GET") {
      await fulfillJson(route, {
        activeRoadmap: undefined,
        items: backlogItems.filter((item) => item.status !== "ARCHIVED"),
      });
      return;
    }
    const backlogItemMatch = apiPath.match(new RegExp(`/api/v1/projects/${SCRUM_PROJECT_ID}/backlog/([^/]+)$`));
    if (backlogItemMatch && request.method() === "PATCH") {
      const backlogItem = backlogItems.find((item) => item.id === backlogItemMatch[1]);
      const payload = request.postDataJSON() as { expectedVersion: number; status?: BacklogStatus };
      if (!backlogItem || backlogItem.version !== payload.expectedVersion) {
        await fulfillJson(route, errorPayload("Backlog item version conflict"), 409, { "x-request-id": "req-scrum-error" });
        return;
      }
      if (payload.status) backlogItem.status = payload.status;
      backlogItem.version += 1;
      await fulfillJson(route, backlogItem);
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${SCRUM_PROJECT_ID}/sprints`) && request.method() === "GET") {
      await fulfillJson(route, { items: sprints });
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${SCRUM_PROJECT_ID}/sprints`) && request.method() === "POST") {
      const payload = request.postDataJSON() as { name: string; goal?: string };
      const sprint = createSprint(payload.name, payload.goal ?? "");
      sprints.unshift(sprint);
      await fulfillJson(route, sprint, 201);
      return;
    }

    const sprintMatch = apiPath.match(new RegExp(`/api/v1/projects/${SCRUM_PROJECT_ID}/sprints/([^/]+)(?:/([^/]+))?$`));
    if (sprintMatch) {
      const sprint = sprints.find((candidate) => candidate.id === sprintMatch[1]);
      if (!sprint) {
        await fulfillJson(route, { statusCode: 404, reasonCode: "RESOURCE_NOT_FOUND", message: "Sprint missing" }, 404);
        return;
      }
      const action = sprintMatch[2];
      if (!action && request.method() === "GET") {
        await fulfillJson(route, sprint);
        return;
      }
      if (action === "add-items" && request.method() === "POST") {
        const payload = request.postDataJSON() as { backlogItemIds: string[] };
        for (const backlogItemId of payload.backlogItemIds) {
          const backlogItem = backlogItems.find((item) => item.id === backlogItemId);
          if (!backlogItem || backlogItem.status !== "READY") {
            await fulfillJson(route, errorPayload("Only READY backlog items can be selected"), 409, { "x-request-id": "req-scrum-error" });
            return;
          }
          backlogItem.status = "SELECTED_FOR_SPRINT";
          backlogItem.version += 1;
          sprint.items.push(createSprintItem(sprint, backlogItem));
        }
        sprint.version += 1;
        await fulfillJson(route, sprint, 201);
        return;
      }
      if (action === "start" && request.method() === "POST") {
        if (sprints.some((candidate) => candidate.active && candidate.projectId === sprint.projectId && candidate.id !== sprint.id)) {
          await fulfillJson(route, errorPayload("Project already has an active sprint"), 409, { "x-request-id": "req-scrum-error" });
          return;
        }
        if (sprint.items.length === 0) {
          await fulfillJson(route, errorPayload("Sprint must have at least one item"), 409, { "x-request-id": "req-scrum-error" });
          return;
        }
        sprint.status = "ACTIVE";
        sprint.active = true;
        sprint.startedAt = "2026-06-25T10:00:00.000Z";
        sprint.version += 1;
        await fulfillJson(route, sprint, 201);
        return;
      }
      if (action === "board-move" && request.method() === "POST") {
        const payload = request.postDataJSON() as {
          itemId: string;
          toStatus: BoardStatus;
          order: number;
          expectedVersion: number;
        };
        const item = sprint.items.find((candidate) => candidate.id === payload.itemId);
        if (!item || item.version !== payload.expectedVersion || payload.toStatus === "BLOCKED") {
          await fulfillJson(route, errorPayload("Sprint item version conflict"), 409, { "x-request-id": "req-scrum-error" });
          return;
        }
        item.boardStatus = payload.toStatus;
        item.order = payload.order;
        item.version += 1;
        await fulfillJson(route, sprint, 201);
        return;
      }
      if (action === "complete" && request.method() === "POST") {
        sprint.status = "COMPLETED";
        sprint.active = false;
        sprint.completedAt = "2026-06-25T11:00:00.000Z";
        sprint.version += 1;
        await fulfillJson(route, sprint, 201);
        return;
      }
      if (action === "cancel" && request.method() === "POST") {
        sprint.status = "CANCELLED";
        sprint.active = false;
        sprint.cancelledAt = "2026-06-25T11:00:00.000Z";
        sprint.version += 1;
        await fulfillJson(route, sprint, 201);
        return;
      }
    }

    await fulfillJson(route, { statusCode: 500, reasonCode: "UNHANDLED_MOCK", message: apiPath }, 500);
  });
}

function project() {
  return {
    id: SCRUM_PROJECT_ID,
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

function createBacklogItems(): BacklogItem[] {
  return [
    createBacklogItem("backlog-ready-1", "Autenticacion real", "READY", 0),
    createBacklogItem("backlog-ready-2", "Tablero persistente", "READY", 1),
    createBacklogItem("backlog-unrefined", "No refinado", "UNREFINED", 2),
    createBacklogItem("backlog-archived", "Archivado", "ARCHIVED", 3),
  ];
}

function createBacklogItem(id: string, title: string, status: BacklogStatus, order: number): BacklogItem {
  return {
    id,
    organizationId: "org-1",
    projectId: SCRUM_PROJECT_ID,
    roadmapId: "roadmap-1",
    roadmapVersionId: "roadmap-version-1",
    milestoneId: "milestone-1",
    milestoneKey: "m1",
    milestoneTitle: "Base",
    epicId: "epic-1",
    epicKey: "e1",
    epicTitle: "Scrum real",
    title,
    description: title,
    type: "STORY",
    priority: order + 1,
    estimate: { unit: "POINTS", value: 3 },
    status,
    acceptanceCriteria: ["Visible"],
    sourceReferences: [],
    traceability: { roadmapId: "roadmap-1" },
    order,
    version: 1,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: "2026-06-25T09:00:00.000Z",
    updatedAt: "2026-06-25T09:00:00.000Z",
  };
}

function createSprint(name: string, goal: string): Sprint {
  const id = `sprint-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return {
    id,
    organizationId: "org-1",
    projectId: SCRUM_PROJECT_ID,
    name,
    goal,
    status: "PLANNING",
    active: false,
    version: 1,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: "2026-06-25T09:30:00.000Z",
    updatedAt: "2026-06-25T09:30:00.000Z",
    items: [],
  };
}

function createSprintItem(sprint: Sprint, backlogItem: BacklogItem): SprintItem {
  return {
    id: `sprint-item-${backlogItem.id}`,
    organizationId: "org-1",
    projectId: SCRUM_PROJECT_ID,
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
    createdAt: "2026-06-25T09:45:00.000Z",
    updatedAt: "2026-06-25T09:45:00.000Z",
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

function errorPayload(message: string) {
  return {
    statusCode: 409,
    reasonCode: "RESOURCE_STATE_CONFLICT",
    message,
    requestId: "req-scrum-error",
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
