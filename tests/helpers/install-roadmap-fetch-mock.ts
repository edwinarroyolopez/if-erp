import { expect, type Page, type Route } from "@playwright/test";
import {
  buildRoadmapImport,
  ROADMAP_PROJECT_ID,
  ROADMAP_SNAPSHOT,
} from "./roadmap-fixtures";

type RoadmapMockInput = {
  activeMilestones?: number;
};

type VersionedRoadmap = ReturnType<typeof createRoadmapFromImport>;

export async function installRoadmapFetchMock(
  page: Page,
  input: RoadmapMockInput = {},
) {
  const previewTokens = new Set<string>();
  const roadmaps: VersionedRoadmap[] = [];

  if (input.activeMilestones) {
    const roadmap = createRoadmapFromImport(
      buildRoadmapImport(input.activeMilestones),
      "roadmap-active-1",
    );
    roadmap.status = "ACTIVE";
    roadmap.activeVersionId = roadmap.latestVersionId;
    roadmap.activeVersion = roadmap.versions[0];
    roadmap.activeVersion.status = "ACTIVE";
    roadmaps.push(roadmap);
  }

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const apiPath = `${url.pathname}${url.search}`;

    if (apiPath.endsWith("/api/v1/auth/web/refresh")) {
      await fulfillJson(route, {
        user: baseUser(),
        accessToken: "access-token-roadmap",
        sessionId: "session-roadmap",
      });
      return;
    }

    if (apiPath.endsWith("/api/v1/auth/web/login")) {
      await fulfillJson(route, {
        user: baseUser(),
        accessToken: "access-token-roadmap",
        sessionId: "session-roadmap",
      });
      return;
    }

    if (apiPath.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: {
          sessionId: "session-roadmap",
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
        moduleCapabilities: ["projects.project.read"],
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

    if (apiPath.endsWith(`/api/v1/projects/${ROADMAP_PROJECT_ID}`)) {
      await fulfillJson(route, {
        id: ROADMAP_PROJECT_ID,
        organizationId: "org-1",
        projectKind: "CLIENT",
        key: "ATLAS-001",
        name: "Proyecto Atlas",
        clientId: "client-1",
        status: "ACTIVE",
        health: "ON_TRACK",
        accessRoleIds: ["role-1"],
        accessPolicyVersion: 1,
      });
      return;
    }

    if (
      apiPath.endsWith(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/context-snapshots`,
      ) &&
      request.method() === "GET"
    ) {
      await fulfillJson(route, { items: [ROADMAP_SNAPSHOT] });
      return;
    }

    if (
      apiPath.endsWith(`/api/v1/projects/${ROADMAP_PROJECT_ID}/roadmaps`) &&
      request.method() === "GET"
    ) {
      await fulfillJson(route, { items: roadmaps });
      return;
    }

    if (
      apiPath.endsWith(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/prompts/roadmap`,
      ) &&
      request.method() === "POST"
    ) {
      expect(request.postDataJSON()).toEqual({
        snapshotId: ROADMAP_SNAPSHOT.id,
        roadmapDraft: "Roadmap draft 30/90/180/365 para Atlas.",
      });
      await fulfillJson(
        route,
        {
          prompt:
            "# Project Roadmap Prompt v1\n" +
            "InflightOS does not call any AI provider.\n" +
            "Project: Proyecto Atlas\n" +
            "Approved source pages:\n" +
            "## Source page 1: Vision documental\n" +
            "Reference: pageId=page-1; pageVersion=3; " +
            "slug=vision-documental; type=OVERVIEW; status=APPROVED\n" +
            "Content:\n" +
            "Contexto documental aprobado del proyecto Atlas.\n" +
            "User roadmap draft:\n" +
            "Roadmap draft 30/90/180/365 para Atlas.",
          promptTemplateVersion: "project-roadmap-generation-v1",
          contractVersion: "inflight.project.roadmap.v1",
          expectedSchemaVersion: "inflight.project.roadmap.v1",
          snapshot: ROADMAP_SNAPSHOT,
          instructions: ["copiar prompt", "usar IA externa", "pegar JSON"],
        },
        201,
      );
      return;
    }

    if (
      apiPath.endsWith(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/roadmap-imports/preview`,
      ) &&
      request.method() === "POST"
    ) {
      const payload = request.postDataJSON() as {
        roadmapImport: Record<string, unknown>;
      };
      if (
        payload.roadmapImport.schemaVersion !== "inflight.project.roadmap.v1"
      ) {
        await fulfillJson(
          route,
          {
            statusCode: 400,
            reasonCode: "VALIDATION_FAILED",
            message: "Roadmap import JSON failed validation",
            requestId: "req-roadmap-invalid",
            metadata: {
              errors: [
                {
                  path: "$.schemaVersion",
                  message: "Expected inflight.project.roadmap.v1.",
                },
              ],
            },
          },
          400,
          { "x-request-id": "req-roadmap-invalid" },
        );
        return;
      }

      const token = `roadmap-preview-${previewTokens.size + 1}.mock-token`;
      previewTokens.add(token);
      await fulfillJson(
        route,
        createPreview(payload.roadmapImport, token),
        201,
      );
      return;
    }

    if (
      apiPath.endsWith(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/roadmap-imports/commit`,
      ) &&
      request.method() === "POST"
    ) {
      const payload = request.postDataJSON() as {
        roadmapImport: ReturnType<typeof buildRoadmapImport>;
        previewToken: string;
      };
      expect(previewTokens.has(payload.previewToken)).toBeTruthy();
      const roadmap = createRoadmapFromImport(
        payload.roadmapImport,
        `roadmap-${roadmaps.length + 1}`,
      );
      roadmaps.splice(0, roadmaps.length, roadmap);
      await fulfillJson(route, roadmap, 201);
      return;
    }

    const activateMatch = apiPath.match(
      new RegExp(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/roadmaps/([^/]+)/activate$`,
      ),
    );
    if (activateMatch && request.method() === "POST") {
      const roadmap = roadmaps.find(
        (candidate) => candidate.id === activateMatch[1],
      );
      if (!roadmap) {
        await fulfillJson(
          route,
          {
            statusCode: 404,
            reasonCode: "RESOURCE_NOT_FOUND",
            message: "Missing",
          },
          404,
        );
        return;
      }
      roadmap.status = "ACTIVE";
      roadmap.activeVersionId = roadmap.latestVersionId;
      roadmap.activeVersion = roadmap.versions[0];
      roadmap.activeVersion.status = "ACTIVE";
      await fulfillJson(route, roadmap, 201);
      return;
    }

    await fulfillJson(
      route,
      { statusCode: 500, reasonCode: "UNHANDLED_MOCK", message: apiPath },
      500,
    );
  });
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

function createPreview(
  roadmapImport: Record<string, unknown>,
  previewToken: string,
) {
  const milestones = Array.isArray(roadmapImport.milestones)
    ? roadmapImport.milestones
    : [];
  const epics = Array.isArray(roadmapImport.epics) ? roadmapImport.epics : [];
  const backlogCandidates = Array.isArray(roadmapImport.backlogCandidates)
    ? roadmapImport.backlogCandidates
    : [];

  return {
    valid: true,
    previewToken,
    contractVersion: "inflight.project.roadmap.v1",
    promptTemplateVersion: "project-roadmap-generation-v1",
    warnings: [],
    errors: [],
    summary: {
      milestones: milestones.length,
      epics: epics.length,
      backlogCandidates: backlogCandidates.length,
    },
    roadmap: roadmapImport.roadmap,
    milestones,
    epics,
    backlogCandidates,
  };
}

function createRoadmapFromImport(
  roadmapImport: ReturnType<typeof buildRoadmapImport>,
  roadmapId: string,
) {
  const version = {
    id: `${roadmapId}-version-1`,
    roadmapId,
    projectId: ROADMAP_PROJECT_ID,
    snapshotId: ROADMAP_SNAPSHOT.id,
    snapshotKey: ROADMAP_SNAPSHOT.snapshotKey,
    snapshotHash: ROADMAP_SNAPSHOT.approvedDocumentationHash,
    title: roadmapImport.roadmap.title,
    versionLabel: roadmapImport.roadmap.versionLabel,
    versionNumber: 1,
    startDate: roadmapImport.roadmap.startDate,
    endDate: roadmapImport.roadmap.endDate,
    status: "DRAFT",
    planningAssumptions: roadmapImport.roadmap.planningAssumptions,
    constraints: roadmapImport.roadmap.constraints,
    horizons: roadmapImport.horizons,
    milestones: roadmapImport.milestones,
    epics: roadmapImport.epics,
    backlogCandidates: roadmapImport.backlogCandidates,
    createdAt: "2026-06-25T10:10:00.000Z",
    updatedAt: "2026-06-25T10:10:00.000Z",
  };

  return {
    id: roadmapId,
    organizationId: "org-1",
    projectId: ROADMAP_PROJECT_ID,
    title: roadmapImport.roadmap.title,
    status: "DRAFT",
    latestVersionId: version.id,
    activeVersionId: undefined as string | undefined,
    activeVersion: undefined as typeof version | undefined,
    versions: [version],
    createdBy: "user-1",
    createdAt: "2026-06-25T10:10:00.000Z",
    updatedAt: "2026-06-25T10:10:00.000Z",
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
    headers,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}
