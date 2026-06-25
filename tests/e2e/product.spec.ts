import { expect, test } from "@playwright/test";
import validDocumentImport from "./fixtures/project-document-import-valid.json";
import invalidSchemaDocumentImport from "./fixtures/project-document-import-invalid-schema.json";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
});

test("redirects a login desde una ruta protegida sin refresh valido", async ({
  page,
}) => {
  await installProductFetchMock(page, { scenario: "anonymous" });

  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  await expect(
    page.getByRole("heading", { name: "Inicia sesion" }),
  ).toBeVisible();
});

test("inicia sesion valido y entra al dashboard", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "dashboard" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("envia al setup cuando la sesion no tiene organizacion activa", async ({
  page,
}) => {
  await installProductFetchMock(page, { scenario: "setup" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL("/organization/setup");
  await expect(
    page.getByRole("heading", { name: "Configura tu organizacion activa" }),
  ).toBeVisible();
});

test("completa una mision con confirmacion real", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "mission" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/missions/mission-1");
  await page.getByRole("button", { name: "Completar mision" }).click();
  await page.getByRole("button", { name: "Completar mision" }).last().click();

  await expect(
    page.getByText("La mision se completo correctamente."),
  ).toBeVisible();
});

test("abre el detalle real del proyecto desde la lista", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "project" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "Proyectos" })).toBeVisible();

  await page.getByRole("link", { name: "Proyecto Atlas" }).click();
  await expect(page).toHaveURL("/projects/project-1");
  await expect(page.getByText("ATLAS-001 · Proyecto Atlas")).toBeVisible();

  await page.getByRole("button", { name: "Volver a proyectos" }).click();
  await expect(page).toHaveURL("/projects");
});

test("crea proyecto con key autogenerada desde el nombre", async ({ page }) => {
  await installProductFetchMock(page, { scenario: "project-create" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects");
  await page.getByRole("button", { name: "Nuevo proyecto" }).click();
  await page.getByLabel("Tipo de proyecto").selectOption("INTERNAL");
  await page.getByLabel("Nombre").fill("Automatización IA / Fase 2");
  await expect(page.getByLabel("Key")).toHaveValue("automatizacion-ia-fase-2");
  await page.getByRole("button", { name: "Crear proyecto" }).click();

  await expect(
    page.getByRole("link", { name: "Automatización IA / Fase 2" }),
  ).toBeVisible();
  await expect(
    page.getByText("automatizacion-ia-fase-2 · Interno"),
  ).toBeVisible();
  await page.getByRole("link", { name: "Automatización IA / Fase 2" }).click();
  await expect(page).toHaveURL("/projects/project-created");
  await expect(
    page.getByRole("heading", {
      name: "automatizacion-ia-fase-2 · Automatización IA / Fase 2",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Preparación" }),
  ).toBeVisible();
  await expect(page.getByText("Preparación Sin preparar")).toBeVisible();
  await expect(
    page.getByText("Crear o importar documentacion base del proyecto"),
  ).toBeVisible();
  const projectNavigation = page.getByRole("navigation", {
    name: "Navegación interna del proyecto",
  });
  await expect(projectNavigation).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Resumen" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Documentación" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Roadmap" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Backlog" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Scrum" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Equipo" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Conexiones" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Actividad" }),
  ).toBeVisible();
  await expect(
    projectNavigation.getByRole("link", { name: "Configuración" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "automatizacion-ia-fase-2 · Automatización IA / Fase 2",
    }),
  ).toBeVisible();
  await expect(page.getByText("Preparación Sin preparar")).toBeVisible();
});

test("documentación crea edita revisa aprueba y persiste paginas reales", async ({
  page,
}) => {
  await installProductFetchMock(page, { scenario: "project" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects/project-1");
  await expect(page.getByRole("link", { name: "Documentación" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Roadmap" })).toBeVisible();

  await page.getByRole("link", { name: "Documentación" }).click();
  await expect(page).toHaveURL("/projects/project-1/documentation");
  await expect(
    page.getByRole("heading", { name: "ATLAS-001 · Documentacion" }),
  ).toBeVisible();
  await expect(
    page.getByText("Paginas documentales versionadas"),
  ).toBeVisible();
  await expect(page.getByText("Aun no hay paginas documentales")).toBeVisible();
  await expect(
    page.getByText(
      "No hay paginas aprobadas; aprueba documentacion antes de snapshot.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Crear snapshot de contexto" }),
  ).toBeDisabled();

  await page.getByRole("button", { name: "Crear pagina manual" }).click();
  await page.getByLabel("Titulo").fill("Vision operativa");
  await page.getByLabel("Resumen").fill("Resumen documental persistido.");
  await page
    .getByLabel("Markdown")
    .fill("# Vision\nContenido persistido del proyecto.");
  await page.getByLabel("Hechos").fill("Proyecto con documentacion real");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Pagina creada")).toBeVisible();
  await expect(page.getByText("vision-operativa").first()).toBeVisible();

  await page.getByRole("button", { name: "Nueva" }).click();
  await page.getByLabel("Titulo").fill("Notas de entrega");
  await page
    .getByLabel("Markdown")
    .fill("Notas persistidas para probar reorder.");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("notas-de-entrega").first()).toBeVisible();
  await page
    .getByRole("listitem")
    .filter({ hasText: "Vision operativa" })
    .getByRole("button", { name: "Bajar" })
    .click();
  await expect(page.getByRole("listitem").first()).toContainText(
    "Notas de entrega",
  );
  await page
    .getByRole("listitem")
    .filter({ hasText: "Vision operativa" })
    .getByRole("button")
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Vision operativa" }),
  ).toBeVisible();
  await expect(page.getByLabel("Titulo")).toHaveValue("Vision operativa");

  await page
    .getByLabel("Resumen")
    .fill("Resumen editado con version esperada.");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Pagina guardada")).toBeVisible();

  await page.getByLabel("Titulo").fill("Provocar error");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText(/requestId: req-doc-error/)).toBeVisible();
  await page.getByLabel("Titulo").fill("Vision operativa");

  await page.getByRole("button", { name: "Enviar a revision" }).click();
  await expect(page.getByText("Enviada a revision")).toBeVisible();
  await page.getByRole("button", { name: "Aprobar" }).click();
  await expect(
    page.getByText("Pagina aprobada", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Titulo")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Guardar" })).toBeDisabled();
  await page
    .getByRole("button", { name: "Crear snapshot de contexto" })
    .click();
  await expect(page.getByText("Snapshot de contexto creado")).toBeVisible();
  await expect(page.getByText("ctx-approved-hash")).toBeVisible();
  await expect(page.getByText("doc-page-1")).toBeVisible();

  await page.reload();
  await page
    .getByRole("listitem")
    .filter({ hasText: "Vision operativa" })
    .getByRole("button")
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Vision operativa" }),
  ).toBeVisible();
  await expect(page.getByText("Aprobada").first()).toBeVisible();
  await expect(page.getByLabel("Titulo")).toBeDisabled();
  await expect(page.getByText("ctx-approved-hash")).toBeVisible();

  await page.getByRole("button", { name: "Volver al proyecto" }).click();

  await expect(page).toHaveURL("/projects/project-1");
  await expect(
    page.getByRole("heading", { name: "Navegación del proyecto" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Roadmap" }).click();
  await expect(
    page.getByRole("heading", { name: "Roadmap · ATLAS-001" }),
  ).toBeVisible();
  await expect(page.getByText("Import roadmap desde snapshot")).toBeVisible();
  await expect(page.getByText("Roadmap vacio")).toBeVisible();
  await page.getByRole("button", { name: "Volver al proyecto" }).click();
  await expect(page).toHaveURL("/projects/project-1");
});

test("import documental genera prompt, previsualiza y confirma paginas DRAFT", async ({
  context,
  page,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await installProductFetchMock(page, { scenario: "project" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects/project-1/documentation");
  await expect(
    page.getByRole("heading", { name: "ATLAS-001 · Documentacion" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Preparar entrevista documental" })
    .click();
  await expect(page.getByText("Prompt documental preparado")).toBeVisible();
  await expect(
    page.getByText("project-documentation-interview-v1"),
  ).toBeVisible();
  await expect(
    page.getByText("inflight.project.documentation.v1").first(),
  ).toBeVisible();
  await expect(page.getByLabel("Prompt documental completo")).toContainText(
    "Proyecto Atlas",
  );
  await page.getByRole("button", { name: "Copiar prompt" }).click();
  await expect(
    page.getByText(/Prompt copiado|No se pudo validar el clipboard/),
  ).toBeVisible();

  await page
    .getByRole("textbox", { name: "JSON documental" })
    .fill(JSON.stringify(validDocumentImport, null, 2));
  await page.getByRole("button", { name: "Validar y previsualizar" }).click();
  await expect(page.getByText("Preview listo")).toBeVisible();
  const previewRegion = page.getByLabel("Preview documental");
  await expect(previewRegion).toContainText("Vision documental importada");
  await expect(previewRegion).toContainText("vision-documental-importada");
  await expect(
    page.getByRole("button", { name: "Confirmar importación" }),
  ).toBeEnabled();
  await expect(page.getByText("Aun no hay paginas documentales")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Aun no hay paginas documentales")).toBeVisible();
  await page
    .getByRole("textbox", { name: "JSON documental" })
    .fill(JSON.stringify(validDocumentImport, null, 2));
  await page.getByRole("button", { name: "Validar y previsualizar" }).click();
  await expect(page.getByText("Preview listo")).toBeVisible();
  await page.getByRole("button", { name: "Confirmar importación" }).click();
  await expect(page.getByText("Importacion confirmada")).toBeVisible();
  await expect(
    page.getByText("Vision documental importada").first(),
  ).toBeVisible();
  await expect(
    page.getByText("vision-documental-importada").first(),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Vision documental importada").first(),
  ).toBeVisible();
  await expect(page.getByText("Borrador").first()).toBeVisible();

  await page
    .getByRole("textbox", { name: "JSON documental" })
    .fill(JSON.stringify(invalidSchemaDocumentImport, null, 2));
  await page.getByRole("button", { name: "Validar y previsualizar" }).click();
  await expect(page.getByText("$.schemaVersion")).toBeVisible();
  await expect(
    page.getByText("requestId: req-import-invalid", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Confirmar importación" }),
  ).toBeDisabled();
});

test("muestra permiso denegado al abrir detalle sin acceso", async ({
  page,
}) => {
  await installProductFetchMock(page, { scenario: "project-denied" });

  await page.goto("/login");
  await page.getByLabel("Correo").fill("ops@inflightos.test");
  await page
    .locator('input[autocomplete="current-password"]')
    .fill("CorrectHorseBatteryStaple");
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.goto("/projects/project-1");
  await expect(
    page.getByText(
      "Tus capacidades actuales no incluyen lectura de este proyecto.",
    ),
  ).toBeVisible();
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
      | "project-create"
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
    "project-create": ["projects.project.read", "projects.project.create"],
    "project-denied": ["projects.project.read"],
  };

  const activeOrganizationIdByScenario: Record<string, string | null> = {
    anonymous: null,
    dashboard: "org-1",
    setup: null,
    mission: "org-1",
    project: "org-1",
    "project-create": "org-1",
    "project-denied": "org-1",
  };
  const createdProjects: Array<{
    id: string;
    key: string;
    name: string;
    clientId?: string;
    status: string;
    projectKind: "CLIENT" | "INTERNAL";
    health: "ON_TRACK";
  }> = [];
  type MockDocumentPage = {
    id: string;
    organizationId: string;
    projectId: string;
    title: string;
    slug: string;
    summary?: string;
    bodyMarkdown?: string;
    pageType: string;
    status: string;
    source: string;
    sortOrder: number;
    version: number;
    checklist: Array<{
      id: string;
      text: string;
      required: boolean;
      completed: boolean;
    }>;
    facts: string[];
    assumptions: string[];
    decisions: string[];
    risks: string[];
    openQuestions: string[];
    createdBy: string;
    updatedBy: string;
    createdAt: string;
    updatedAt: string;
  };
  const documentPages: MockDocumentPage[] = [];
  type MockContextSnapshot = {
    id: string;
    organizationId: string;
    projectId: string;
    snapshotKey: string;
    title: string;
    sourcePageIds: string[];
    sourcePageVersions: Record<string, number>;
    approvedDocumentationHash: string;
    contentSummary: string;
    facts: string[];
    assumptions: string[];
    decisions: string[];
    risks: string[];
    openQuestions: string[];
    constraints: string[];
    createdBy: string;
    createdAt: string;
  };
  const contextSnapshots: MockContextSnapshot[] = [];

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
          body: JSON.stringify({
            statusCode: 401,
            reasonCode: "AUTH_REFRESH_INVALID",
            message: "Refresh invalid",
          }),
        });
        return;
      }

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
          items: [
            {
              id: "org-1",
              key: "flight-automation",
              name: "Flight Automation LLC",
              status: "ACTIVE",
            },
          ],
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects") && request.method() === "POST") {
      const payload = request.postDataJSON() as {
        key?: string;
        name: string;
        projectKind: "CLIENT" | "INTERNAL";
        clientId?: string;
      };
      expect(payload.key).toBe("automatizacion-ia-fase-2");
      const createdProject = {
        id: "project-created",
        key: payload.key ?? "automatizacion-ia-fase-2",
        name: payload.name,
        clientId: payload.clientId,
        status: "DRAFT",
        projectKind: payload.projectKind,
        health: "ON_TRACK" as const,
      };
      createdProjects.unshift(createdProject);
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ...createdProject,
          organizationId: "org-1",
          accessRoleIds: ["role-1"],
          accessPolicyVersion: 1,
          createdBy: "user-1",
        }),
      });
      return;
    }

    if (
      path.endsWith("/api/v1/clients") ||
      path.endsWith("/api/v1/projects") ||
      path === "/api/v1/missions" ||
      path.endsWith("/api/v1/media-batches") ||
      path.endsWith("/api/v1/deliverables") ||
      path.endsWith("/api/v1/invoice-requests")
    ) {
      if (path.endsWith("/api/v1/projects")) {
        const projectItemsByScenario: Record<
          string,
          Array<{
            id: string;
            key: string;
            name: string;
            clientId?: string;
            status: string;
            projectKind: "CLIENT" | "INTERNAL";
            health: "ON_TRACK";
          }>
        > = {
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
          "project-create": createdProjects,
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
          body: JSON.stringify({
            items: projectItemsByScenario[input.scenario] ?? [],
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [] }),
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

    if (path.endsWith("/api/v1/projects/project-created")) {
      const project = createdProjects[0];
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...project,
          organizationId: "org-1",
          description: "Proyecto creado desde el formulario real de proyectos.",
          objective: "Validar el hub operativo con readiness derivado.",
          startDate: "2026-07-01",
          targetDate: "2026-09-30",
          accessRoleIds: ["role-1"],
          accessPolicyVersion: 1,
          createdBy: "user-1",
          createdAt: "2026-06-24T00:00:00.000Z",
          updatedAt: "2026-06-24T00:00:00.000Z",
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1/readiness")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "DOCUMENTING",
          level: "DOCUMENTING",
          nextLevel: "DOCUMENTED",
          progress: 20,
          blockingReasons: [
            {
              code: "REQUIRED_DOCUMENTATION_APPROVAL_REQUIRED",
              message: "Faltan paginas documentales obligatorias aprobadas",
            },
          ],
          completedSignals: [
            {
              code: "DOCUMENTATION_STARTED",
              message: "Existe documentacion inicial del proyecto",
            },
          ],
          nextRecommendedAction: {
            code: "APPROVE_DOCUMENTATION",
            message: "Revisar y aprobar documentacion requerida",
          },
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-created/readiness")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "EMPTY",
          level: "EMPTY",
          nextLevel: "DOCUMENTING",
          progress: 0,
          blockingReasons: [
            {
              code: "USEFUL_DOCUMENTATION_REQUIRED",
              message:
                "No existe contenido documental util aprobado o en progreso",
            },
          ],
          completedSignals: [],
          nextRecommendedAction: {
            code: "START_DOCUMENTATION",
            message: "Crear o importar documentacion base del proyecto",
          },
        }),
      });
      return;
    }

    if (
      path.endsWith("/api/v1/projects/project-1/document-pages") &&
      request.method() === "GET"
    ) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: documentPages }),
      });
      return;
    }

    if (
      path.endsWith("/api/v1/projects/project-1/context-snapshots") &&
      request.method() === "GET"
    ) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: contextSnapshots }),
      });
      return;
    }

    if (
      path.endsWith("/api/v1/projects/project-1/roadmaps") &&
      request.method() === "GET"
    ) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [] }),
      });
      return;
    }

    if (
      path.endsWith("/api/v1/projects/project-1/context-snapshots") &&
      request.method() === "POST"
    ) {
      const approvedPages = documentPages.filter(
        (pageRecord) => pageRecord.status === "APPROVED",
      );
      if (approvedPages.length === 0) {
        await route.fulfill({
          status: 409,
          contentType: "application/json",
          body: JSON.stringify({
            statusCode: 409,
            reasonCode: "RESOURCE_STATE_CONFLICT",
            message:
              "At least one approved document page is required to create a context snapshot",
          }),
        });
        return;
      }
      if (contextSnapshots.length === 0) {
        const sourcePageVersions = Object.fromEntries(
          approvedPages.map((pageRecord) => [
            pageRecord.id,
            pageRecord.version,
          ]),
        );
        contextSnapshots.push({
          id: "snapshot-1",
          organizationId: "org-1",
          projectId: "project-1",
          snapshotKey: "ctx-approved-hash",
          title: "Contexto aprobado - ATLAS-001",
          sourcePageIds: approvedPages.map((pageRecord) => pageRecord.id),
          sourcePageVersions,
          approvedDocumentationHash:
            "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
          contentSummary:
            "Vision operativa: Resumen editado con version esperada.",
          facts: approvedPages.flatMap((pageRecord) => pageRecord.facts),
          assumptions: approvedPages.flatMap(
            (pageRecord) => pageRecord.assumptions,
          ),
          decisions: approvedPages.flatMap(
            (pageRecord) => pageRecord.decisions,
          ),
          risks: approvedPages.flatMap((pageRecord) => pageRecord.risks),
          openQuestions: approvedPages.flatMap(
            (pageRecord) => pageRecord.openQuestions,
          ),
          constraints: [],
          createdBy: "user-1",
          createdAt: "2026-06-24T00:30:00.000Z",
        });
      }
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(contextSnapshots[0]),
      });
      return;
    }

    if (
      path.endsWith(
        "/api/v1/projects/project-1/prompts/documentation-interview",
      )
    ) {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          prompt:
            "# Project Documentation Interview Prompt v1\nInflightOS does not call any AI provider.\nProject: Proyecto Atlas\nKey: ATLAS-001",
          promptTemplateVersion: "project-documentation-interview-v1",
          contractVersion: "inflight.project.documentation.v1",
          projectContext: {
            name: "Proyecto Atlas",
            key: "ATLAS-001",
            description: "Proyecto de automatizacion documental.",
            objective: "Validar import documental externo.",
            projectKind: "CLIENT",
          },
          instructions: [
            "copiar prompt",
            "pegarlo en IA externa",
            "responder preguntas",
            "copiar JSON final",
            "volver a InflightOS",
            "importar JSON",
          ],
          expectedSchemaVersion: "inflight.project.documentation.v1",
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1/document-imports/preview")) {
      const payload = request.postDataJSON() as {
        documentImport: {
          schemaVersion?: string;
          pages?: Array<{ slug?: string }>;
        };
      };
      if (
        payload.documentImport.schemaVersion !==
        "inflight.project.documentation.v1"
      ) {
        await route.fulfill({
          status: 400,
          headers: { "x-request-id": "req-import-invalid" },
          contentType: "application/json",
          body: JSON.stringify({
            statusCode: 400,
            reasonCode: "VALIDATION_FAILED",
            message: "Document import JSON failed validation",
            requestId: "req-import-invalid",
            metadata: {
              errors: [
                {
                  path: "$.schemaVersion",
                  message: "Expected inflight.project.documentation.v1.",
                },
              ],
            },
          }),
        });
        return;
      }
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          valid: true,
          previewToken: "doc-import-preview-v1.mock-token",
          contractVersion: "inflight.project.documentation.v1",
          promptTemplateVersion: "project-documentation-interview-v1",
          warnings: [],
          errors: [],
          summary: {
            pagesToCreate: 1,
            checklistItems: 1,
            facts: 1,
            assumptions: 0,
            decisions: 0,
            risks: 0,
            openQuestions: 0,
          },
          pagesToCreate: [
            {
              clientReference: "overview-page",
              title: "Vision documental importada",
              slug: "vision-documental-importada",
              pageType: "OVERVIEW",
              sortOrder: 0,
              checklistCount: 1,
              factsCount: 1,
              assumptionsCount: 0,
              decisionsCount: 0,
              risksCount: 0,
              openQuestionsCount: 0,
              sourceReferenceCount: 1,
              summary: "Resumen suficiente de la documentacion importada.",
            },
          ],
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1/document-imports/commit")) {
      const now = "2026-06-24T00:20:00.000Z";
      const pageRecord: MockDocumentPage = {
        id: `doc-page-${documentPages.length + 1}`,
        organizationId: "org-1",
        projectId: "project-1",
        title: "Vision documental importada",
        slug: "vision-documental-importada",
        summary: "Resumen suficiente de la documentacion importada.",
        bodyMarkdown:
          "# Vision documental\nContenido importado desde una IA externa sin proveedor conectado.",
        pageType: "OVERVIEW",
        status: "DRAFT",
        source: "AI_IMPORT",
        sortOrder: documentPages.length,
        version: 1,
        checklist: [
          {
            id: "scope-confirmed",
            text: "Alcance inicial confirmado",
            required: true,
            completed: false,
          },
        ],
        facts: ["El flujo usa una IA externa fuera de InflightOS."],
        assumptions: [],
        decisions: [],
        risks: [],
        openQuestions: [],
        createdBy: "user-1",
        updatedBy: "user-1",
        createdAt: now,
        updatedAt: now,
      };
      if (
        !documentPages.some(
          (pageRecord) => pageRecord.slug === "vision-documental-importada",
        )
      ) {
        documentPages.push(pageRecord);
      }
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          committed: true,
          sourceImportId: "doc-import-preview-v1.mock-token",
          summary: { pagesCreated: 1, draftPagesCreated: 1 },
          pages: [
            documentPages.find(
              (pageRecord) => pageRecord.slug === "vision-documental-importada",
            ),
          ],
        }),
      });
      return;
    }

    if (
      path.endsWith("/api/v1/projects/project-1/document-pages") &&
      request.method() === "POST"
    ) {
      const payload = request.postDataJSON() as {
        title: string;
        slug?: string;
        summary?: string;
        bodyMarkdown?: string;
        pageType?: string;
        facts?: string[];
        assumptions?: string[];
        decisions?: string[];
        risks?: string[];
        openQuestions?: string[];
      };
      const now = "2026-06-24T00:00:00.000Z";
      const pageRecord: MockDocumentPage = {
        id: `doc-page-${documentPages.length + 1}`,
        organizationId: "org-1",
        projectId: "project-1",
        title: payload.title,
        slug: payload.slug ?? slugify(payload.title),
        summary: payload.summary,
        bodyMarkdown: payload.bodyMarkdown,
        pageType: payload.pageType ?? "OVERVIEW",
        status: "DRAFT",
        source: "MANUAL",
        sortOrder: documentPages.length,
        version: 1,
        checklist: [],
        facts: payload.facts ?? [],
        assumptions: payload.assumptions ?? [],
        decisions: payload.decisions ?? [],
        risks: payload.risks ?? [],
        openQuestions: payload.openQuestions ?? [],
        createdBy: "user-1",
        updatedBy: "user-1",
        createdAt: now,
        updatedAt: now,
      };
      documentPages.push(pageRecord);
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(pageRecord),
      });
      return;
    }

    if (path.endsWith("/api/v1/projects/project-1/document-pages/reorder")) {
      const payload = request.postDataJSON() as {
        items: Array<{ id: string; sortOrder: number }>;
      };
      for (const item of payload.items) {
        const pageRecord = documentPages.find(
          (candidate) => candidate.id === item.id,
        );
        if (pageRecord) {
          pageRecord.sortOrder = item.sortOrder;
          pageRecord.version += 1;
        }
      }
      documentPages.sort((left, right) => left.sortOrder - right.sortOrder);
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ items: documentPages }),
      });
      return;
    }

    const documentPageMatch = path.match(
      /\/api\/v1\/projects\/project-1\/document-pages\/([^/]+)(?:\/(submit-review|approve|archive))?$/,
    );
    if (documentPageMatch) {
      const pageRecord = documentPages.find(
        (candidate) => candidate.id === documentPageMatch[1],
      );
      if (!pageRecord) {
        await route.fulfill({
          status: 404,
          contentType: "application/json",
          body: JSON.stringify({
            statusCode: 404,
            reasonCode: "RESOURCE_NOT_FOUND",
            message: "Missing",
          }),
        });
        return;
      }

      const action = documentPageMatch[2];
      if (request.method() === "PATCH") {
        const payload = request.postDataJSON() as Partial<MockDocumentPage> & {
          expectedVersion: number;
        };
        if (payload.title === "Provocar error") {
          await route.fulfill({
            status: 409,
            headers: { "x-request-id": "req-doc-error" },
            contentType: "application/json",
            body: JSON.stringify({
              statusCode: 409,
              reasonCode: "RESOURCE_STATE_CONFLICT",
              message: "Document page version conflict",
              requestId: "req-doc-error",
            }),
          });
          return;
        }
        const pageUpdates = Object.fromEntries(
          Object.entries(payload).filter(([key]) => key !== "expectedVersion"),
        ) as Partial<MockDocumentPage>;
        Object.assign(pageRecord, {
          ...pageUpdates,
          version: pageRecord.version + 1,
          updatedAt: "2026-06-24T00:10:00.000Z",
        });
      }

      if (request.method() === "POST" && action === "submit-review") {
        pageRecord.status = "IN_REVIEW";
        pageRecord.version += 1;
      }

      if (request.method() === "POST" && action === "approve") {
        pageRecord.status = "APPROVED";
        pageRecord.version += 1;
      }

      if (request.method() === "POST" && action === "archive") {
        pageRecord.status = "ARCHIVED";
        pageRecord.version += 1;
      }

      await route.fulfill({
        status: request.method() === "POST" ? 201 : 200,
        contentType: "application/json",
        body: JSON.stringify(pageRecord),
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
          bodyMarkdown:
            "Esta vista muestra el documento de operacion base del proyecto.",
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
          notes:
            "Plan inicial en borrador, completar hitos conforme avance la entrega.",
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
        body: JSON.stringify({
          id: "mission-1",
          key: "MIS-001",
          name: "Mission One",
          projectId: "project-1",
          status: "READY",
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/missions/mission-1/complete")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          missionId: "mission-1",
          status: "COMPLETED",
          eventId: "mission-completed:mission-1",
        }),
      });
      return;
    }

    if (path.endsWith("/api/v1/auth/sessions")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [] }),
      });
      return;
    }

    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({
        statusCode: 404,
        reasonCode: "RESOURCE_NOT_FOUND",
        message: `Unhandled mocked path: ${path}`,
      }),
    });
  });
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}
