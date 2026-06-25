import { describe, expect, test } from "vitest";

import {
  connectProjectConnectorResponseSchema,
  projectConnectorMirrorDetailResponseSchema,
  projectConnectorMirrorListResponseSchema,
  projectDetailSchema,
  projectListResponseSchema,
  syncProjectConnectorResponseSchema,
} from "./api-contracts";

describe("project contracts", () => {
  const projectListPayload = {
    items: [
      {
        id: "project-1",
        organizationId: "org-1",
        projectKind: "CLIENT",
        key: "ATLAS-001",
        name: "Proyecto Atlas",
        clientId: "client-1",
        status: "ACTIVE",
        health: "ON_TRACK",
      },
    ],
  } as const;

  const projectDetailPayload = {
    id: "project-1",
    organizationId: "org-1",
    projectKind: "CLIENT",
    key: "ATLAS-001",
    name: "Proyecto Atlas",
    clientId: "client-1",
    status: "ACTIVE",
    health: "ON_TRACK",
    accessRoleIds: ["role-1", "role-2"],
    accessPolicyVersion: 1,
  } as const;

  test("parses valid project list payload", () => {
    const parsed = projectListResponseSchema.parse(projectListPayload);

    expect(parsed.items).toHaveLength(1);
    expect(parsed.items[0]).toMatchObject(projectListPayload.items[0]);
  });

  test("parses valid project detail payload", () => {
    const parsed = projectDetailSchema.parse(projectDetailPayload);

    expect(parsed).toMatchObject(projectDetailPayload);
  });

  test("rejects malformed project detail payload", () => {
    expect(() => {
      projectDetailSchema.parse({
        id: "project-1",
        key: "ATLAS-001",
        name: "Proyecto Atlas",
        clientId: "client-1",
        status: "ACTIVE",
        projectKind: "CLIENT",
        health: "ON_TRACK",
      });
    }).toThrow();
  });
});

describe("project connector mirror contracts", () => {
  const mirrorPayload = {
    id: "mirror-1",
    organizationId: "org-1",
    projectId: "project-1",
    remoteConnectionId: "remote-connection-1",
    remoteConnectorId: "remote-connector-1",
    connectorKey: "jira",
    connectorName: "Jira",
    projectKey: "ATLAS-001",
    host: "https://connectors.internal",
    apiKeyPrefix: "ifc_live_abc...",
    status: "CONNECTED",
    connectedAt: "2026-06-25T10:00:00.000Z",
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
  } as const;

  test("parses valid list, detail, connect and sync payloads", () => {
    expect(projectConnectorMirrorListResponseSchema.parse({ items: [mirrorPayload] }).items[0]).toMatchObject(mirrorPayload);
    expect(projectConnectorMirrorDetailResponseSchema.parse(mirrorPayload)).toMatchObject(mirrorPayload);
    expect(connectProjectConnectorResponseSchema.parse(mirrorPayload)).toMatchObject(mirrorPayload);
    expect(syncProjectConnectorResponseSchema.parse(mirrorPayload)).toMatchObject(mirrorPayload);
  });

  test("rejects responses that include a full apiKey", () => {
    expect(() =>
      projectConnectorMirrorDetailResponseSchema.parse({
        ...mirrorPayload,
        apiKey: "ifc_live_full_secret_value",
      }),
    ).toThrow();
  });

  test("rejects endpoint runtime payload leakage", () => {
    expect(() =>
      projectConnectorMirrorDetailResponseSchema.parse({
        ...mirrorPayload,
        endpoints: [
          {
            ...mirrorPayload.endpoints[0],
            responseJson: { secret: "runtime" },
          },
        ],
      }),
    ).toThrow();
  });
});
