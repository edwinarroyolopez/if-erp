import path from "node:path";
import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const artifactDir = path.resolve(__dirname, "../../../ai/artifacts/inflight-project-operating-system/visual");

test.beforeEach(async ({ page }) => {
  mkdirSync(artifactDir, { recursive: true });
  await page.addInitScript(() => window.localStorage.clear());
});

test("capture project detail - allowed state", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "project" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "Proyectos" })).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "projects-list-allowed-1440.png"), fullPage: true });

  await page.getByRole("link", { name: "Proyecto Atlas" }).click();
  await expect(page.getByText("ATLAS-001 · Proyecto Atlas")).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "project-detail-allowed-1440.png"), fullPage: true });

  await page.getByRole("link", { name: "Documentacion" }).click();
  await expect(page.getByRole("heading", { name: /Documentacion · ATLAS-001/ })).toBeVisible();
  await expect(page.getByText("Resumen base del documento operativo del proyecto.")).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "project-documentation-placeholder-1440.png"), fullPage: true });

  await page.getByRole("button", { name: "Volver al proyecto" }).click();
  await page.getByRole("link", { name: "Roadmap" }).click();
  await expect(page.getByRole("heading", { name: /Roadmap · ATLAS-001/ })).toBeVisible();
  await expect(page.getByText("Plan inicial en borrador, completar hitos conforme avance la entrega.")).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "project-roadmap-placeholder-1440.png"), fullPage: true });
});

test("capture project detail - denied state", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "project-denied" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/project-1");
  await expect(
    page.getByText("Tus capacidades actuales no incluyen lectura de este proyecto."),
  ).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "project-detail-denied-390.png"), fullPage: true });
});

async function installProductFetchMock(
  page: import("@playwright/test").Page,
  input: { scenario: "project" | "project-denied" },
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
    project: ["projects.project.read"],
    "project-denied": ["projects.project.read"],
  };

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = `${url.pathname}${url.search}`;
    const activeOrganizationId = "org-1";

    if (path.endsWith("/api/v1/auth/web/refresh")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: baseUser(),
          accessToken: "access-token-1",
          sessionId: "session-1",
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/auth/web/login")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: baseUser(),
          accessToken: "access-token-1",
          sessionId: "session-1",
        }),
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
        body: JSON.stringify({
          items: [{
            id: "org-1",
            key: "flight-automation",
            name: "Flight Automation LLC",
            status: "ACTIVE",
          }],
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: "project-1",
              projectKind: "CLIENT",
              key: "ATLAS-001",
              name: "Proyecto Atlas",
              clientId: "client-1",
              status: "ACTIVE",
              health: "ON_TRACK",
            },
          ],
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1")) {
      if (input.scenario === "project-denied") {
        await route.fulfill({
          status: 403,
          contentType: "application/json",
          body: JSON.stringify({
            statusCode: 403,
            reasonCode: "AUTH_ACCESS_DENIED",
            message: "Access denied",
          }),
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

    await route.continue();
  });
}
