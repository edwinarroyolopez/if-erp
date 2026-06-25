import { expect, type Page, type Route } from "@playwright/test";
import {
  buildRoadmapImport,
  ROADMAP_PROJECT_ID,
  ROADMAP_SNAPSHOT,
} from "./roadmap-fixtures";

export async function installBacklogFetchMock(page: Page) {
  const roadmapImport = buildRoadmapImport(2);
  const activeRoadmap = createActiveRoadmap(roadmapImport);
  const backlogItems: BacklogItem[] = [];
  const teamMembers = createTeamMembers();
  const sprints = createSprints();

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
        accessToken: "access-token-backlog",
        sessionId: "session-backlog",
      });
      return;
    }
    if (apiPath.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: {
          sessionId: "session-backlog",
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
      apiPath.endsWith(`/api/v1/projects/${ROADMAP_PROJECT_ID}/backlog`) &&
      request.method() === "GET"
    ) {
      await fulfillJson(route, {
        activeRoadmap,
        items: backlogItems.filter((item) => item.status !== "ARCHIVED"),
      });
      return;
    }
    if (
      apiPath.endsWith(`/api/v1/projects/${ROADMAP_PROJECT_ID}/team`) &&
      request.method() === "GET"
    ) {
      await fulfillJson(route, {
        items: teamMembers,
        capacityUnit: "HOURS_PER_WEEK",
        activeCapacity: 32,
      });
      return;
    }
    if (
      apiPath.endsWith(`/api/v1/projects/${ROADMAP_PROJECT_ID}/sprints`) &&
      request.method() === "GET"
    ) {
      await fulfillJson(route, { items: sprints });
      return;
    }
    const addSprintItemsMatch = apiPath.match(
      new RegExp(`/api/v1/projects/${ROADMAP_PROJECT_ID}/sprints/([^/]+)/add-items$`),
    );
    if (addSprintItemsMatch && request.method() === "POST") {
      const sprint = sprints.find((candidate) => candidate.id === addSprintItemsMatch[1]);
      const payload = request.postDataJSON() as { backlogItemIds: string[] };
      if (!sprint) {
        await fulfillJson(route, { statusCode: 404, reasonCode: "RESOURCE_NOT_FOUND", message: "Missing sprint" }, 404);
        return;
      }
      for (const backlogItemId of payload.backlogItemIds) {
        const backlogItem = backlogItems.find((candidate) => candidate.id === backlogItemId);
        if (!backlogItem || sprint.items.some((item) => item.backlogItemId === backlogItemId)) continue;
        backlogItem.status = "SELECTED_FOR_SPRINT";
        backlogItem.version += 1;
        sprint.items.push(createSprintItem(sprint.id, backlogItem, sprint.items.length));
      }
      sprint.version += 1;
      await fulfillJson(route, sprint, 201);
      return;
    }
    const removeSprintItemMatch = apiPath.match(
      new RegExp(`/api/v1/projects/${ROADMAP_PROJECT_ID}/sprints/([^/]+)/remove-item$`),
    );
    if (removeSprintItemMatch && request.method() === "POST") {
      const sprint = sprints.find((candidate) => candidate.id === removeSprintItemMatch[1]);
      const payload = request.postDataJSON() as { itemId: string; expectedVersion: number };
      const sprintItem = sprint?.items.find((candidate) => candidate.id === payload.itemId);
      if (!sprint || !sprintItem || sprintItem.version !== payload.expectedVersion) {
        await fulfillJson(route, { statusCode: 409, reasonCode: "RESOURCE_STATE_CONFLICT", message: "Sprint item version conflict", requestId: "req-backlog-error" }, 409, { "x-request-id": "req-backlog-error" });
        return;
      }
      sprint.items = sprint.items.filter((candidate) => candidate.id !== payload.itemId);
      sprint.version += 1;
      const backlogItem = backlogItems.find((candidate) => candidate.id === sprintItem.backlogItemId);
      if (backlogItem) {
        backlogItem.status = "READY";
        backlogItem.version += 1;
      }
      await fulfillJson(route, sprint, 201);
      return;
    }
    if (
      apiPath.endsWith(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/backlog/import-from-roadmap/preview`,
      ) &&
      request.method() === "POST"
    ) {
      await fulfillJson(route, createPreview(activeRoadmap, backlogItems), 201);
      return;
    }
    if (
      apiPath.endsWith(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/backlog/import-from-roadmap/commit`,
      ) &&
      request.method() === "POST"
    ) {
      expect(request.postDataJSON()).toEqual({
        previewToken: "backlog-preview-token",
      });
      const preview = createPreview(activeRoadmap, backlogItems);
      const created = preview.candidates
        .filter((candidate) => !candidate.alreadyImported)
        .map((candidate) => createBacklogItem(candidate, backlogItems.length));
      backlogItems.push(...created);
      await fulfillJson(
        route,
        {
          committed: true,
          created,
          skipped: backlogItems.filter(
            (item) =>
              !created.includes(item) &&
              preview.candidates.some(
                (candidate) =>
                  candidate.sourceCandidateKey === item.sourceCandidateKey,
              ),
          ),
          items: backlogItems,
          summary: {
            created: created.length,
            skipped: preview.summary.alreadyImported,
          },
        },
        201,
      );
      return;
    }
    if (
      apiPath.endsWith(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/backlog/reorder`,
      ) &&
      request.method() === "POST"
    ) {
      const payload = request.postDataJSON() as {
        items: Array<{ id: string; order: number; expectedVersion: number }>;
      };
      for (const input of payload.items) {
        const item = backlogItems.find(
          (candidate) => candidate.id === input.id,
        );
        if (item) {
          item.order = input.order;
          item.version += 1;
        }
      }
      backlogItems.sort((left, right) => left.order - right.order);
      await fulfillJson(route, {
        items: backlogItems.filter((item) => item.status !== "ARCHIVED"),
      });
      return;
    }
    const itemMatch = apiPath.match(
      new RegExp(
        `/api/v1/projects/${ROADMAP_PROJECT_ID}/backlog/([^/]+)(?:/(archive))?$`,
      ),
    );
    if (itemMatch) {
      const item = backlogItems.find(
        (candidate) => candidate.id === itemMatch[1],
      );
      if (!item) {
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
      if (itemMatch[2] === "archive" && request.method() === "POST") {
        item.status = "ARCHIVED";
        item.version += 1;
        item.archivedAt = "2026-06-25T12:30:00.000Z";
        await fulfillJson(route, item, 201);
        return;
      }
      if (request.method() === "PATCH") {
        const payload = request.postDataJSON() as Partial<BacklogItem> & {
          expectedVersion: number;
        };
        if (payload.title === "Provocar error") {
          await fulfillJson(
            route,
            {
              statusCode: 409,
              reasonCode: "RESOURCE_STATE_CONFLICT",
              message: "Backlog item version conflict",
              requestId: "req-backlog-error",
            },
            409,
            { "x-request-id": "req-backlog-error" },
          );
          return;
        }
        const { expectedVersion, ...updates } = payload;
        void expectedVersion;
        Object.assign(item, updates, {
          version: item.version + 1,
          updatedAt: "2026-06-25T12:20:00.000Z",
        });
        await fulfillJson(route, item);
        return;
      }
    }
    await fulfillJson(
      route,
      { statusCode: 500, reasonCode: "UNHANDLED_MOCK", message: apiPath },
      500,
    );
  });
}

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
  assigneeId?: string;
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
};

type TeamMember = {
  id: string;
  organizationId: string;
  projectId: string;
  userId?: string;
  displayName: string;
  email?: string;
  role: string;
  capacity: number;
  capacityUnit: "HOURS_PER_WEEK";
  status: "PLANNED" | "ACTIVE" | "INACTIVE";
  version: number;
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
  status: "PLANNING" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  active: boolean;
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  items: SprintItem[];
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
  boardStatus: "TO_DO";
  order: number;
  version: number;
  sourceBacklogVersion: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
};

function createActiveRoadmap(
  roadmapImport: ReturnType<typeof buildRoadmapImport>,
) {
  const version = {
    id: "roadmap-version-1",
    roadmapId: "roadmap-1",
    projectId: ROADMAP_PROJECT_ID,
    snapshotId: ROADMAP_SNAPSHOT.id,
    snapshotKey: ROADMAP_SNAPSHOT.snapshotKey,
    snapshotHash: ROADMAP_SNAPSHOT.approvedDocumentationHash,
    title: roadmapImport.roadmap.title,
    versionLabel: "v1",
    versionNumber: 1,
    startDate: roadmapImport.roadmap.startDate,
    endDate: roadmapImport.roadmap.endDate,
    status: "ACTIVE",
    planningAssumptions: roadmapImport.roadmap.planningAssumptions,
    constraints: roadmapImport.roadmap.constraints,
    horizons: roadmapImport.horizons,
    milestones: roadmapImport.milestones.map((item, index) => ({
      ...item,
      id: `milestone-doc-${index + 1}`,
    })),
    epics: roadmapImport.epics.map((item, index) => ({
      ...item,
      id: `epic-doc-${index + 1}`,
    })),
    backlogCandidates: roadmapImport.backlogCandidates,
    createdAt: "2026-06-25T12:00:00.000Z",
    updatedAt: "2026-06-25T12:00:00.000Z",
  };
  return {
    id: "roadmap-1",
    organizationId: "org-1",
    projectId: ROADMAP_PROJECT_ID,
    title: roadmapImport.roadmap.title,
    status: "ACTIVE",
    activeVersionId: version.id,
    latestVersionId: version.id,
    activeVersion: version,
    versions: [version],
    createdBy: "user-1",
    createdAt: "2026-06-25T12:00:00.000Z",
    updatedAt: "2026-06-25T12:00:00.000Z",
  };
}

function createTeamMembers(): TeamMember[] {
  return [
    {
      id: "membership-1",
      organizationId: "org-1",
      projectId: ROADMAP_PROJECT_ID,
      userId: "user-1",
      displayName: "Ops User",
      email: "ops@inflightos.test",
      role: "PROJECT_LEAD",
      capacity: 32,
      capacityUnit: "HOURS_PER_WEEK",
      status: "ACTIVE",
      version: 1,
      createdBy: "user-1",
      updatedBy: "user-1",
      createdAt: "2026-06-25T12:00:00.000Z",
      updatedAt: "2026-06-25T12:00:00.000Z",
    },
  ];
}

function createSprints(): Sprint[] {
  return [
    {
      id: "sprint-active-1",
      organizationId: "org-1",
      projectId: ROADMAP_PROJECT_ID,
      name: "P1 Reconocimiento",
      goal: "Validar backlog operativo",
      status: "PLANNING",
      active: false,
      version: 1,
      createdBy: "user-1",
      updatedBy: "user-1",
      createdAt: "2026-06-25T12:00:00.000Z",
      updatedAt: "2026-06-25T12:00:00.000Z",
      items: [],
    },
  ];
}

function createSprintItem(
  sprintId: string,
  backlogItem: BacklogItem,
  order: number,
): SprintItem {
  return {
    id: `sprint-item-${backlogItem.id}`,
    organizationId: backlogItem.organizationId,
    projectId: backlogItem.projectId,
    sprintId,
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
    order,
    version: 1,
    sourceBacklogVersion: backlogItem.version,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: "2026-06-25T12:20:00.000Z",
    updatedAt: "2026-06-25T12:20:00.000Z",
  };
}

function createPreview(
  activeRoadmap: ReturnType<typeof createActiveRoadmap>,
  backlogItems: BacklogItem[],
) {
  const version = activeRoadmap.activeVersion;
  const candidates = version.backlogCandidates.map((candidate, index) => {
    const epic =
      version.epics.find((item) => item.key === candidate.epicKey) ??
      version.epics[0];
    const milestone =
      version.milestones.find((item) => item.key === epic.milestoneKey) ??
      version.milestones[0];
    const sourceCandidateKey = String(candidate.key);
    const candidateRecord = candidate as Record<string, unknown>;
    const previewCandidate: BacklogCandidate = {
      roadmapId: activeRoadmap.id,
      roadmapVersionId: version.id,
      milestoneId: String(milestone.id),
      milestoneKey: String(milestone.key),
      milestoneTitle: String(milestone.title),
      epicId: String(epic.id),
      epicKey: String(epic.key),
      epicTitle: String(epic.title),
      title: String(candidate.title),
      description: String(
        candidateRecord.rationale ?? candidateRecord.description ?? "",
      ),
      type: String(candidate.title).includes("2") ? "ENABLER" : "STORY",
      priority: index + 1,
      estimate: candidate.estimate as Record<string, unknown>,
      status: "UNREFINED" as const,
      acceptanceCriteria: ["Criterio aceptado"],
      sourceReferences: [
        { referenceType: "SNAPSHOT", referenceId: ROADMAP_SNAPSHOT.id },
      ],
      traceability: {
        roadmapId: activeRoadmap.id,
        roadmapVersionId: version.id,
        roadmapVersionLabel: version.versionLabel,
        snapshotId: version.snapshotId,
        snapshotKey: version.snapshotKey,
        milestoneId: milestone.id,
        milestoneKey: milestone.key,
        epicId: epic.id,
        epicKey: epic.key,
        sourceCandidateKey,
      },
      order: index,
      sourceCandidateKey,
      alreadyImported: backlogItems.some(
        (item: BacklogItem) => item.sourceCandidateKey === sourceCandidateKey,
      ),
    };
    return previewCandidate;
  });
  return {
    valid: true,
    previewToken: "backlog-preview-token",
    roadmapId: activeRoadmap.id,
    roadmapVersionId: version.id,
    roadmapVersionLabel: version.versionLabel,
    snapshotId: version.snapshotId,
    warnings: [],
    errors: [],
    summary: {
      candidates: candidates.length,
      alreadyImported: candidates.filter(
        (candidate) => candidate.alreadyImported,
      ).length,
      willCreate: candidates.filter((candidate) => !candidate.alreadyImported)
        .length,
    },
    candidates,
  };
}

function createBacklogItem(
  candidate: BacklogCandidate,
  order: number,
): BacklogItem {
  const { alreadyImported, ...itemFields } = candidate;
  void alreadyImported;
  return {
    ...itemFields,
    id: `backlog-${candidate.sourceCandidateKey}`,
    organizationId: "org-1",
    projectId: ROADMAP_PROJECT_ID,
    order,
    status: "UNREFINED" as const,
    version: 1,
    createdBy: "user-1",
    updatedBy: "user-1",
    createdAt: "2026-06-25T12:10:00.000Z",
    updatedAt: "2026-06-25T12:10:00.000Z",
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
