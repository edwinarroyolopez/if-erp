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

async function installProductFetchMock(
  page: import("@playwright/test").Page,
  input: { scenario: "anonymous" | "dashboard" | "setup" | "mission" },
) {
  await page.addInitScript(
    ({ scenario }) => {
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
      };

      const activeOrganizationIdByScenario: Record<string, string | null> = {
        anonymous: null,
        dashboard: "org-1",
        setup: null,
        mission: "org-1",
      };

      window.fetch = async (input, init) => {
        const request = input instanceof Request ? input : new Request(String(input), init);
        const url = new URL(request.url, window.location.origin);
        const path = `${url.pathname}${url.search}`;
        const activeOrganizationId = activeOrganizationIdByScenario[scenario];
        const json = (body: unknown, status = 200) =>
          new Response(JSON.stringify(body), {
            status,
            headers: {
              "Content-Type": "application/json",
            },
          });

        if (path.endsWith("/api/v1/auth/web/refresh")) {
          return json(
            {
              statusCode: 401,
              reasonCode: "AUTH_REFRESH_INVALID",
              message: "Refresh invalid",
            },
            401,
          );
        }

        if (path.endsWith("/api/v1/auth/web/login")) {
          return json({
            user: baseUser(),
            accessToken: "access-token-1",
            sessionId: "session-1",
          });
        }

        if (path.endsWith("/api/v1/auth/me")) {
          return json({
            user: baseUser(),
            session: {
              sessionId: "session-1",
              sessionKind: "HUMAN",
              activeOrganizationId,
              readOnly: false,
            },
          });
        }

        if (path.endsWith("/api/v1/auth/capabilities")) {
          return json({
            activeOrganizationId,
            readOnly: false,
            moduleCapabilities: moduleCapabilitiesByScenario[scenario],
          });
        }

        if (path.endsWith("/api/v1/organizations/me")) {
          return json({
            items: [
              {
                id: "org-1",
                key: "flight-automation",
                name: "Flight Automation LLC",
                status: "ACTIVE",
              },
            ],
          });
        }

        if (path.endsWith("/api/v1/clients")) {
          return json({ items: [] });
        }

        if (path.endsWith("/api/v1/projects")) {
          return json({ items: [] });
        }

        if (path === "/api/v1/missions") {
          return json({ items: [] });
        }

        if (path.endsWith("/api/v1/media-batches")) {
          return json({ items: [] });
        }

        if (path.endsWith("/api/v1/deliverables")) {
          return json({ items: [] });
        }

        if (path.endsWith("/api/v1/invoice-requests")) {
          return json({ items: [] });
        }

        if (path.endsWith("/api/v1/missions/mission-1")) {
          return json({
            id: "mission-1",
            key: "MIS-001",
            name: "Mission One",
            projectId: "project-1",
            status: "READY",
          });
        }

        if (path.endsWith("/api/v1/missions/mission-1/complete")) {
          return json({
            missionId: "mission-1",
            status: "COMPLETED",
            eventId: "mission-completed:mission-1",
          });
        }

        if (path.endsWith("/api/v1/auth/sessions")) {
          return json({
            items: [],
          });
        }

        return json(
          {
            statusCode: 404,
            reasonCode: "RESOURCE_NOT_FOUND",
            message: `Unhandled mocked path: ${path}`,
          },
          404,
        );
      };
    },
    input,
  );
}
