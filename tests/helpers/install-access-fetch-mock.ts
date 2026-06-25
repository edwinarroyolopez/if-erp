import type { Page, Route } from "@playwright/test";

export async function installAccessFetchMock(
  page: Page,
  input: { scenario: "access" | "access-save-error" | "access-partial-create" },
) {
  const permissions = [
    { id: "permission-1", key: "projects.project.read", moduleKey: "projects", resourceKey: "project", actionKey: "read" },
    { id: "permission-2", key: "projects.project.create", moduleKey: "projects", resourceKey: "project", actionKey: "create" },
    { id: "permission-3", key: "projects.project.assign_roles", moduleKey: "projects", resourceKey: "project", actionKey: "assign_roles" },
    { id: "permission-4", key: "flight.mission.read", moduleKey: "flight", resourceKey: "mission", actionKey: "read" },
    { id: "permission-5", key: "flight.mission.create", moduleKey: "flight", resourceKey: "mission", actionKey: "create" },
    { id: "permission-6", key: "flight.mission.complete", moduleKey: "flight", resourceKey: "mission", actionKey: "complete" },
    { id: "permission-7", key: "admin.role.read", moduleKey: "admin", resourceKey: "role", actionKey: "read" },
    { id: "permission-8", key: "admin.role.create", moduleKey: "admin", resourceKey: "role", actionKey: "create" },
    { id: "permission-9", key: "admin.permission.assign", moduleKey: "admin", resourceKey: "permission", actionKey: "assign" },
    { id: "permission-10", key: "admin.role.assign", moduleKey: "admin", resourceKey: "role", actionKey: "assign" },
  ];

  const rolePermissionsById: Record<string, string[]> = {
    "role-super": permissions.map((permission) => permission.key),
    "role-dev": ["projects.project.read"],
    "role-pm": ["projects.project.read", "projects.project.create", "flight.mission.read"],
  };

  const roles = [
    { id: "role-super", organizationId: "org-1", key: "SUPERADMIN", name: "Super Administrator", status: "ACTIVE", version: 3, systemDefined: true },
    { id: "role-dev", organizationId: "org-1", key: "DEVELOPER", name: "Developer", status: "ACTIVE", version: 1, systemDefined: false },
    { id: "role-pm", organizationId: "org-1", key: "PROJECT_MANAGER", name: "Project Manager", status: "ACTIVE", version: 1, systemDefined: false },
  ];

  const projects = [
    { id: "project-1", organizationId: "org-1", projectKind: "CLIENT", clientId: "client-1", key: "TORRE_NORTE", name: "Torre Norte", status: "ACTIVE", health: "ON_TRACK" },
    { id: "project-2", organizationId: "org-1", projectKind: "CLIENT", clientId: "client-1", key: "HANGAR_SUR", name: "Hangar Sur", status: "ACTIVE", health: "ON_TRACK" },
  ];

  const users = [
    { id: "user-1", email: "ana@inflightos.test", displayName: "Ana Ruiz", status: "ACTIVE" },
    { id: "user-2", email: "carlos@inflightos.test", displayName: "Carlos Perez", status: "ACTIVE" },
    { id: "user-3", email: "sofia@inflightos.test", displayName: "Sofia Torres", status: "INVITED" },
  ];

  const searchCalls: string[] = [];
  let createdRoleCount = 0;
  const assignments = [
    {
      id: "assignment-1",
      organizationId: "org-1",
      principalType: "USER",
      principalId: "user-1",
      roleId: "role-dev",
      roleKey: "DEVELOPER",
      roleName: "Developer",
      scopeType: "ORGANIZATION",
      scopeId: "org-1",
      status: "ACTIVE",
      assignedBy: "user-1",
      createdAt: new Date("2026-06-24T10:00:00.000Z").toISOString(),
    },
  ];

  const baseUser = () => ({
    id: "user-1",
    email: "ops@inflightos.test",
    displayName: "Ops User",
    status: "ACTIVE",
    sessionVersion: 1,
    authorizationVersion: 1,
  });

  const buildRoles = () =>
    roles.map((role) => ({
      ...role,
      permissionKeys: [...(rolePermissionsById[role.id] ?? [])],
    }));

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = `${url.pathname}${url.search}`;

    if (path.endsWith("/api/v1/auth/web/refresh")) {
      await fulfillJson(route, { user: baseUser(), accessToken: "access-token-1", sessionId: "session-1" });
      return;
    }

    if (path.endsWith("/api/v1/auth/me")) {
      await fulfillJson(route, {
        user: baseUser(),
        session: {
          sessionId: "session-1",
          sessionKind: "HUMAN",
          activeOrganizationId: "org-1",
          readOnly: false,
        },
      });
      return;
    }

    if (path.endsWith("/api/v1/auth/capabilities")) {
      await fulfillJson(route, {
        activeOrganizationId: "org-1",
        readOnly: false,
        moduleCapabilities: [
          "admin.role.read",
          "admin.role.create",
          "admin.permission.assign",
          "admin.role.assign",
          "admin.user.read",
          "admin.role_assignment.read",
          "projects.project.read",
        ],
      });
      return;
    }

    if (path.endsWith("/api/v1/organizations/me")) {
      await fulfillJson(route, {
        items: [{ id: "org-1", key: "flight-automation", name: "Flight Automation LLC", status: "ACTIVE" }],
      });
      return;
    }

    if (path.endsWith("/api/v1/permissions")) {
      await fulfillJson(route, { items: permissions });
      return;
    }

    if (path.endsWith("/api/v1/roles")) {
      if (request.method() === "POST") {
        const payload = request.postDataJSON() as { key: string; name: string };
        createdRoleCount += 1;
        const role = {
          id: `role-created-${createdRoleCount}`,
          organizationId: "org-1",
          key: payload.key,
          name: payload.name,
          status: "ACTIVE",
          version: 1,
          systemDefined: false,
        };
        roles.push(role);
        rolePermissionsById[role.id] = [];
        await fulfillJson(route, { id: role.id, key: role.key, name: role.name, version: role.version }, 201);
        return;
      }

      await fulfillJson(route, { items: buildRoles() });
      return;
    }

    if (url.pathname.startsWith("/api/v1/roles/") && url.pathname.endsWith("/permissions")) {
      const roleId = url.pathname.split("/")[4] ?? "";
      const payload = request.postDataJSON() as { permissionKeys?: string[] };
      const nextPermissionKeys = Array.isArray(payload.permissionKeys) ? payload.permissionKeys : [];

      if (input.scenario === "access-save-error" && roleId === "role-dev") {
        await fulfillJson(route, { statusCode: 409, reasonCode: "RESOURCE_STATE_CONFLICT", message: "save failed" }, 409);
        return;
      }

      if (input.scenario === "access-partial-create" && roleId.startsWith("role-created-")) {
        await fulfillJson(route, { statusCode: 409, reasonCode: "RESOURCE_STATE_CONFLICT", message: "partial failure" }, 409);
        return;
      }

      rolePermissionsById[roleId] = [...new Set(nextPermissionKeys)].sort();
      const role = roles.find((item) => item.id === roleId);
      if (role) {
        role.version += 1;
      }

      await fulfillJson(route, { id: roleId, version: role?.version ?? 1 }, 201);
      return;
    }

    if (path.endsWith("/api/v1/role-assignments")) {
      if (request.method() === "POST") {
        const payload = request.postDataJSON() as {
          principalId: string;
          roleId: string;
          scopeType: string;
          scopeId: string;
        };
        const role = roles.find((item) => item.id === payload.roleId);
        assignments.unshift({
          id: `assignment-${assignments.length + 1}`,
          organizationId: "org-1",
          principalType: "USER",
          principalId: payload.principalId,
          roleId: payload.roleId,
          roleKey: role?.key ?? payload.roleId,
          roleName: role?.name ?? payload.roleId,
          scopeType: payload.scopeType,
          scopeId: payload.scopeId,
          status: "ACTIVE",
          assignedBy: "user-1",
          createdAt: new Date().toISOString(),
        });
        await fulfillJson(route, { id: `assignment-${assignments.length}` }, 201);
        return;
      }

      await fulfillJson(route, { items: assignments });
      return;
    }

    if (path.startsWith("/api/v1/admin/users")) {
      const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
      searchCalls.push(query);
      const items = query ? users.filter((user) => `${user.displayName} ${user.email}`.toLowerCase().includes(query)) : users;
      await fulfillJson(route, { items });
      return;
    }

    if (path.endsWith("/api/v1/projects")) {
      await fulfillJson(route, { items: projects });
      return;
    }

    if (path.endsWith("/api/v1/auth/sessions")) {
      await fulfillJson(route, { items: [] });
      return;
    }

    if (path.endsWith("/api/v1/clients") || path === "/api/v1/missions" || path.endsWith("/api/v1/media-batches") || path.endsWith("/api/v1/deliverables") || path.endsWith("/api/v1/invoice-requests")) {
      await fulfillJson(route, { items: [] });
      return;
    }

    await fulfillJson(route, {
      statusCode: 404,
      reasonCode: "RESOURCE_NOT_FOUND",
      message: `Unhandled mocked path: ${path}`,
    }, 404);
  });

  return { searchCalls };
}

async function fulfillJson(route: Route, body: unknown, status = 200) {
  await route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}
