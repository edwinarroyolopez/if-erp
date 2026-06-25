import { expect, type Page, type Route } from "@playwright/test";

type IntegrationsScenario =
  | "empty"
  | "connect-success"
  | "connect-error"
  | "blocked"
  | "sync-revoked"
  | "forbidden";

export async function installIntegrationsFetchMock(
  page: Page,
  scenario: IntegrationsScenario = "connect-success",
) {
  const mirrors: ConnectorMirror[] =
    scenario === "blocked" ? [createMirror({ status: "BLOCKED" })] :
    scenario === "sync-revoked" ? [createMirror({ status: "CONNECTED" })] :
    [];

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const apiPath = `${url.pathname}${url.search}`;

    if (
      apiPath.endsWith("/api/v1/auth/web/refresh") ||
      apiPath.endsWith("/api/v1/auth/web/login")
    ) {
      await fulfillJson(route, {
        user: baseUser(),
        accessToken: "access-token-integrations",
        sessionId: "session-integrations",
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: {
          sessionId: "session-integrations",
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
        moduleCapabilities:
          scenario === "forbidden"
            ? ["projects.project.read"]
            : [
                "projects.project.read",
                "projects.integration.read",
                "projects.integration.manage",
              ],
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/organizations/me")) {
      await fulfillJson(route, {
        items: [
          {
            id: "org-1",
            key: "flight-automation",
            name: "Flight Automation LLC",
            status: "ACTIVE",
          },
        ],
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/projects/project-1")) {
      await fulfillJson(route, baseProject());
      return;
    }
    if (apiPath.endsWith("/api/v1/projects/project-1/readiness")) {
      await fulfillJson(route, {
        status: "READY_TO_START",
        level: "READY_TO_START",
        nextLevel: null,
        progress: 100,
        blockingReasons: [],
        completedSignals: [],
        nextRecommendedAction: null,
      });
      return;
    }
    if (
      apiPath.endsWith("/api/v1/projects/project-1/integrations/connectors/connect") &&
      request.method() === "POST"
    ) {
      expect(request.url()).not.toContain("ifc_live_test_redacted");
      const payload = request.postDataJSON() as {
        projectKey: string;
        host: string;
        apiKey: string;
      };
      expect(payload.apiKey).toBe("ifc_live_test_redacted");
      if (scenario === "connect-error") {
        await fulfillJson(
          route,
          {
            statusCode: 400,
            reasonCode: "PROJECT_CONNECTOR_PROJECT_KEY_MISMATCH",
            message: "Project key mismatch",
            requestId: "req-integrations-mismatch",
          },
          400,
          { "x-request-id": "req-integrations-mismatch" },
        );
        return;
      }
      const mirror = createMirror({
        host: payload.host,
        projectKey: payload.projectKey,
        status: "CONNECTED",
      });
      mirrors.splice(0, mirrors.length, mirror);
      await fulfillJson(route, mirror, 201);
      return;
    }
    const syncMatch = apiPath.match(
      /\/api\/v1\/projects\/project-1\/integrations\/connectors\/([^/]+)\/sync$/,
    );
    if (syncMatch && request.method() === "POST") {
      const mirror = mirrors.find((candidate) => candidate.id === syncMatch[1]);
      if (!mirror) {
        await fulfillJson(route, notFoundBody(apiPath), 404);
        return;
      }
      if (scenario === "sync-revoked") {
        Object.assign(mirror, {
          status: "REVOKED" as const,
          revokedAt: "2026-06-25T11:30:00.000Z",
          revokeReason: "Remote token revoked",
        });
      } else {
        mirror.lastSyncedAt = "2026-06-25T11:35:00.000Z";
      }
      await fulfillJson(route, mirror, 201);
      return;
    }
    const detailMatch = apiPath.match(
      /\/api\/v1\/projects\/project-1\/integrations\/connectors\/([^/]+)$/,
    );
    if (detailMatch && request.method() === "GET") {
      const mirror = mirrors.find((candidate) => candidate.id === detailMatch[1]);
      await fulfillJson(route, mirror ?? notFoundBody(apiPath), mirror ? 200 : 404);
      return;
    }
    if (
      apiPath.endsWith("/api/v1/projects/project-1/integrations/connectors") &&
      request.method() === "GET"
    ) {
      await fulfillJson(route, { items: mirrors });
      return;
    }
    await fulfillJson(route, notFoundBody(apiPath), 500);
  });
}

type ConnectorMirror = ReturnType<typeof createMirror>;

function createMirror(input: {
  host?: string;
  projectKey?: string;
  status: "CONNECTED" | "BLOCKED" | "REVOKED";
}) {
  return {
    id: "mirror-1",
    organizationId: "org-1",
    projectId: "project-1",
    remoteConnectionId: "remote-connection-1",
    remoteConnectorId: "remote-connector-1",
    connectorKey: "jira",
    connectorName: "Jira",
    projectKey: input.projectKey ?? "ATLAS-001",
    host: input.host ?? "https://connectors.internal",
    apiKeyPrefix: "ifc_live_abc...",
    status: input.status,
    connectedAt: "2026-06-25T10:00:00.000Z",
    blockedAt: input.status === "BLOCKED" ? "2026-06-25T11:00:00.000Z" : undefined,
    blockedReason: input.status === "BLOCKED" ? "Remote quota exceeded" : undefined,
    revokedAt: input.status === "REVOKED" ? "2026-06-25T11:30:00.000Z" : undefined,
    revokeReason: input.status === "REVOKED" ? "Remote token revoked" : undefined,
    lastSyncedAt: "2026-06-25T10:05:00.000Z",
    endpoints: [
      {
        id: "endpoint-1",
        key: "issues.list",
        name: "List issues",
        method: "GET",
        path: "/issues",
        status: "ACTIVE",
      },
    ],
    createdByUserId: "user-1",
    updatedByUserId: "user-1",
    createdAt: "2026-06-25T10:00:00.000Z",
    updatedAt: "2026-06-25T10:05:00.000Z",
  };
}

function baseProject() {
  return {
    id: "project-1",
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
    email: "ops@inflightos.test",
    displayName: "Ops User",
    status: "ACTIVE",
    sessionVersion: 1,
    authorizationVersion: 1,
  };
}

function notFoundBody(apiPath: string) {
  return { statusCode: 404, reasonCode: "UNHANDLED_MOCK", message: apiPath };
}

async function fulfillJson(
  route: Route,
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  await route.fulfill({
    status,
    headers,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}
