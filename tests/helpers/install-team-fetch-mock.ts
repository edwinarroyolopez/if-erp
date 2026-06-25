import { type Page, type Route } from "@playwright/test";

export const TEAM_PROJECT_ID = "project-1";

type MembershipRole =
  | "PROJECT_LEAD"
  | "PRODUCT_OWNER"
  | "ENGINEER"
  | "DESIGNER"
  | "QA"
  | "STAKEHOLDER"
  | "OBSERVER";
type MembershipStatus = "PLANNED" | "ACTIVE" | "INACTIVE";

type Membership = {
  id: string;
  organizationId: string;
  projectId: string;
  userId?: string;
  displayName: string;
  email?: string;
  role: MembershipRole;
  capacity: number;
  capacityUnit: "HOURS_PER_WEEK";
  status: MembershipStatus;
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  deactivatedAt?: string;
};

export async function installTeamFetchMock(page: Page) {
  const memberships: Membership[] = [];
  let sequence = 1;

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const apiPath = `${url.pathname}${url.search}`;

    if (apiPath.endsWith("/api/v1/auth/web/refresh") || apiPath.endsWith("/api/v1/auth/web/login")) {
      await fulfillJson(route, {
        user: baseUser(),
        accessToken: "access-token-team",
        sessionId: "session-team",
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: {
          sessionId: "session-team",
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
        moduleCapabilities: ["projects.project.read", "projects.team.read", "projects.team.manage"],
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
    if (apiPath.endsWith(`/api/v1/projects/${TEAM_PROJECT_ID}`)) {
      await fulfillJson(route, project());
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${TEAM_PROJECT_ID}/readiness`)) {
      await fulfillJson(route, readiness(activeCapacity(memberships)));
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${TEAM_PROJECT_ID}/team`) && request.method() === "GET") {
      await fulfillJson(route, teamResponse(memberships));
      return;
    }
    if (apiPath.endsWith(`/api/v1/projects/${TEAM_PROJECT_ID}/team`) && request.method() === "POST") {
      const payload = request.postDataJSON() as Partial<Membership>;
      if (!payload.displayName || !payload.role || !payload.capacity || payload.capacity < 1 || payload.capacity > 80) {
        await fulfillJson(route, errorPayload("Invalid team payload"), 400, { "x-request-id": "req-team-validation" });
        return;
      }
      const membership: Membership = {
        id: `membership-${sequence++}`,
        organizationId: "org-1",
        projectId: TEAM_PROJECT_ID,
        displayName: payload.displayName,
        email: payload.email,
        role: payload.role,
        capacity: payload.capacity,
        capacityUnit: "HOURS_PER_WEEK",
        status: payload.status ?? "ACTIVE",
        version: 1,
        createdBy: "user-1",
        updatedBy: "user-1",
        createdAt: "2026-06-25T10:00:00.000Z",
        updatedAt: "2026-06-25T10:00:00.000Z",
      };
      memberships.unshift(membership);
      await fulfillJson(route, membership, 201);
      return;
    }

    const membershipMatch = apiPath.match(new RegExp(`/api/v1/projects/${TEAM_PROJECT_ID}/team/([^/]+)(?:/([^/]+))?$`));
    if (membershipMatch) {
      const membership = memberships.find((candidate) => candidate.id === membershipMatch[1]);
      if (!membership) {
        await fulfillJson(route, { statusCode: 404, reasonCode: "RESOURCE_NOT_FOUND", message: "Membership missing" }, 404);
        return;
      }
      const action = membershipMatch[2];
      const payload = (request.postDataJSON() ?? {}) as Partial<Membership> & { expectedVersion?: number };
      if (payload.expectedVersion !== membership.version) {
        await fulfillJson(route, errorPayload("Membership version conflict"), 409, { "x-request-id": "req-team-version" });
        return;
      }
      if (!action && request.method() === "PATCH") {
        membership.displayName = payload.displayName ?? membership.displayName;
        membership.email = payload.email;
        membership.role = payload.role ?? membership.role;
        membership.capacity = payload.capacity ?? membership.capacity;
        membership.version += 1;
        membership.updatedAt = "2026-06-25T10:15:00.000Z";
        await fulfillJson(route, membership);
        return;
      }
      if (action === "deactivate" && request.method() === "POST") {
        membership.status = "INACTIVE";
        membership.deactivatedAt = "2026-06-25T10:30:00.000Z";
        membership.version += 1;
        await fulfillJson(route, membership, 201);
        return;
      }
      if (action === "activate" && request.method() === "POST") {
        membership.status = "ACTIVE";
        membership.deactivatedAt = undefined;
        membership.version += 1;
        await fulfillJson(route, membership, 201);
        return;
      }
    }

    if (apiPath.includes("/api/v1/projects/forbidden/team") || apiPath.endsWith("/api/v1/projects/forbidden")) {
      await fulfillJson(route, {
        statusCode: 403,
        reasonCode: "AUTHZ_DENIED",
        message: "Forbidden",
        requestId: "req-team-forbidden",
      }, 403, { "x-request-id": "req-team-forbidden" });
      return;
    }

    await fulfillJson(route, { statusCode: 500, reasonCode: "UNHANDLED_MOCK", message: apiPath }, 500);
  });
}

function teamResponse(memberships: Membership[]) {
  return {
    items: memberships,
    capacityUnit: "HOURS_PER_WEEK",
    activeCapacity: activeCapacity(memberships),
  };
}

function activeCapacity(memberships: Membership[]) {
  return memberships
    .filter((membership) => membership.status === "ACTIVE")
    .reduce((total, membership) => total + membership.capacity, 0);
}

function readiness(capacity: number) {
  if (capacity > 0) {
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
    status: "BACKLOG_READY",
    level: "BACKLOG_READY",
    nextLevel: "READY_TO_START",
    progress: 85,
    blockingReasons: [
      { code: "MINIMUM_TEAM_AND_CAPACITY_REQUIRED", message: "Add active team capacity" },
    ],
    completedSignals: [
      { code: "CONTEXT_SNAPSHOT_READY", message: "Context snapshot ready" },
      { code: "SCRUM_READY", message: "Scrum ready" },
    ],
    nextRecommendedAction: { code: "ADD_TEAM_CAPACITY", message: "Add active team capacity" },
  };
}

function project() {
  return {
    id: TEAM_PROJECT_ID,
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
    reasonCode: "TEAM_CONFLICT",
    message,
    requestId: "req-team-error",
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
