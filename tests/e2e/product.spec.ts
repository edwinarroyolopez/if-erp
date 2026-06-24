import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
});

test("redirects a login desde una ruta protegida sin refresh valido", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "anonymous" });

  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  await expect(page.getByRole("heading", { name: "Inicia sesion" })).toBeVisible();
});

test("inicia sesion valido y entra al dashboard", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "dashboard" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("envia al setup cuando la sesion no tiene organizacion activa", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "setup" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL("/organization/setup");
  await expect(page.getByRole("heading", { name: "Configura tu organizacion activa" })).toBeVisible();
});

test("completa una mision con confirmacion real", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "mission" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/missions/mission-1");
  await page.getByRole("button", { name: "Completar mision" }).click();
  await page.getByRole("button", { name: "Completar mision" }).last().click();

  await expect(page.getByText("La mision se completo correctamente.")).toBeVisible();
});

test("abre el detalle real del proyecto desde la lista", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "project" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "Proyectos" })).toBeVisible();

  await page.getByRole("link", { name: "Proyecto Atlas" }).click();
  await expect(page).toHaveURL("/projects/project-1");
  await expect(page.getByText("ATLAS-001 · Proyecto Atlas")).toBeVisible();

  await page.getByRole("button", { name: "Volver a proyectos" }).click();
  await expect(page).toHaveURL("/projects");
});

test("explora documentacion y roadmap de proyecto como placeholders controlados", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "project" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects/project-1");
  await expect(page.getByRole("link", { name: "Documentacion" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Roadmap" })).toBeVisible();

  await page.getByRole("link", { name: "Documentacion" }).click();
  await expect(page.getByRole("heading", { name: /Documentacion · ATLAS-001/ })).toBeVisible();
  await expect(page.getByText("Resumen base del documento operativo del proyecto.")).toBeVisible();
  await page.getByRole("button", { name: "Volver al proyecto" }).click();

  await expect(page).toHaveURL("/projects/project-1");
  await expect(page.getByRole("heading", { name: "Navegacion del proyecto" })).toBeVisible();
  await page.getByRole("link", { name: "Roadmap" }).click();
  await expect(page.getByRole("heading", { name: /Roadmap · ATLAS-001/ })).toBeVisible();
  await expect(page.getByText("Plan inicial en borrador, completar hitos conforme avance la entrega.")).toBeVisible();
  await page.getByRole("button", { name: "Volver al proyecto" }).click();
  await expect(page).toHaveURL("/projects/project-1");
});

test("muestra permiso denegado al abrir detalle sin acceso", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "project-denied" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects/project-1");
  await expect(page.getByText("Tus capacidades actuales no incluyen lectura de este proyecto.")).toBeVisible();
});

async function installProductFetchMock(
  page: import("@playwright/test").Page,
  input: {
    scenario:
      | "anonymous"
      | "dashboard"
      | "setup"
      | "mission"
      | "project"
      | "project-denied";
  },
) {
  const baseUser = () => ({
    id: "user-1",
    email: "ops@inflightos.test",
    displayName: "Ops User",
    status: "ACTIVE",
    sessionVersion: 1,
    authorizationVersion: 1,
  });

  const moduleCapabilitiesByScenario: Record<string, string[]> = {
    anonymous: [],
    dashboard: [
      "crm.client.read",
      "projects.project.read",
      "flight.mission.read",
      "image.media_batch.read",
      "deliverables.deliverable.read",
      "finance.invoice.read",
    ],
    setup: ["crm.client.read"],
    mission: ["flight.mission.read", "flight.mission.complete"],
    project: ["projects.project.read"],
    "project-denied": ["projects.project.read"],
  };

  const activeOrganizationIdByScenario: Record<string, string | null> = {
    anonymous: null,
    dashboard: "org-1",
    setup: null,
    mission: "org-1",
    project: "org-1",
    "project-denied": "org-1",
  };

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = `${url.pathname}${url.search}`;
    const activeOrganizationId = activeOrganizationIdByScenario[input.scenario];

    if (path.endsWith("/api/v1/auth/web/refresh")) {
      if (input.scenario === "anonymous") {
        await route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({ statusCode: 401, reasonCode: "AUTH_REFRESH_INVALID", message: "Refresh invalid" }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ user: baseUser(), accessToken: "access-token-1", sessionId: "session-1" }),
      });
      return;
    }

    if (path.endsWith("/api/v1/auth/web/login")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ user: baseUser(), accessToken: "access-token-1", sessionId: "session-1" }),
      });
      return;
    }

    if (path.endsWith("/api/v1/auth/me")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: baseUser(),
          session: {
            sessionId: "session-1",
            sessionKind: "HUMAN",
            activeOrganizationId,
            readOnly: false,
          },
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/auth/capabilities")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          activeOrganizationId,
          readOnly: false,
          moduleCapabilities: moduleCapabilitiesByScenario[input.scenario],
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/organizations/me")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [{ id: "org-1", key: "flight-automation", name: "Flight Automation LLC", status: "ACTIVE" }] }),
      });
      return;
    }

    if (path.endsWith("/api/v1/clients") || path.endsWith("/api/v1/projects") || path === "/api/v1/missions" || path.endsWith("/api/v1/media-batches") || path.endsWith("/api/v1/deliverables") || path.endsWith("/api/v1/invoice-requests")) {
      if (path.endsWith("/api/v1/projects")) {
        const projectItemsByScenario: Record<string, Array<{ id: string; key: string; name: string; clientId: string; status: string; projectKind: "CLIENT"; health: "ON_TRACK" }>> = {
          project: [
            {
              id: "project-1",
              key: "ATLAS-001",
              name: "Proyecto Atlas",
              clientId: "client-1",
              status: "ACTIVE",
              projectKind: "CLIENT",
              health: "ON_TRACK",
            },
          ],
          "project-denied": [
            {
              id: "project-1",
              key: "ATLAS-001",
              name: "Proyecto Atlas",
              clientId: "client-1",
              status: "ACTIVE",
              projectKind: "CLIENT",
              health: "ON_TRACK",
            },
          ],
        };

        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ items: projectItemsByScenario[input.scenario] ?? [] }),
        });
        return;
      }

      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1")) {
      if (input.scenario === "project-denied") {
        await route.fulfill({
          status: 403,
          contentType: "application/json",
          body: JSON.stringify({ statusCode: 403, reasonCode: "AUTH_ACCESS_DENIED", message: "Access denied" }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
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
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1/readiness")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          level: "DOCUMENTING",
          nextLevel: "DOCUMENTED",
          blockingReasons: [
            {
              code: "REQUIRED_DOCUMENTATION_APPROVAL_REQUIRED",
              message: "Faltan paginas documentales obligatorias aprobadas",
            },
          ],
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1/documentation")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "documentation-1",
          projectId: "project-1",
          slug: "overview",
          title: "Documentacion del proyecto",
          summary: "Resumen base del documento operativo del proyecto.",
          bodyMarkdown: "Esta vista muestra el documento de operacion base del proyecto.",
          pageType: "OVERVIEW",
          status: "DRAFT",
          version: 1,
          sortOrder: 0,
          checklist: [
            {
              id: "goals-defined",
              text: "Objetivos y restricciones iniciales definidos",
              required: true,
              completed: false,
            },
          ],
          createdBy: "user-1",
          updatedBy: "user-1",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1/roadmap")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "roadmap-1",
          projectId: "project-1",
          title: "Roadmap del proyecto",
          status: "PLANNING",
          version: 1,
          horizonMonths: 6,
          notes: "Plan inicial en borrador, completar hitos conforme avance la entrega.",
          items: [
            {
              id: "kickoff",
              title: "Kickoff operativo",
              startDate: "2026-01-01",
              endDate: "2026-01-14",
              status: "PLANNED",
              owners: ["PM"],
              dependencies: [],
              deliveryRisk: "Definir riesgos del despliegue.",
            },
          ],
          createdBy: "user-1",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/missions/mission-1")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ id: "mission-1", key: "MIS-001", name: "Mission One", projectId: "project-1", status: "READY" }),
      });
      return;
    }

    if (path.endsWith("/api/v1/missions/mission-1/complete")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ missionId: "mission-1", status: "COMPLETED", eventId: "mission-completed:mission-1" }),
      });
      return;
    }

    if (path.endsWith("/api/v1/auth/sessions")) {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) });
      return;
    }

    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ statusCode: 404, reasonCode: "RESOURCE_NOT_FOUND", message: `Unhandled mocked path: ${path}` }),
    });
  });
}
