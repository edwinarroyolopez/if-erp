import { describe, expect, test } from "vitest";

import { projectDetailSchema, projectListResponseSchema } from "./api-contracts";

describe("project contracts", () => {
  const projectListPayload = {
    items: [
      {
        id: "project-1",
        key: "ATLAS-001",
        name: "Proyecto Atlas",
        clientId: "client-1",
        status: "ACTIVE",
      },
    ],
  } as const;

  const projectDetailPayload = {
    id: "project-1",
    key: "ATLAS-001",
    name: "Proyecto Atlas",
    clientId: "client-1",
    status: "ACTIVE",
    accessRoleIds: ["role-1", "role-2"],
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
      });
    }).toThrow();
  });
});
