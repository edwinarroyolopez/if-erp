import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import validDocumentImport from "./fixtures/project-document-import-valid.json";
import invalidSchemaDocumentImport from "./fixtures/project-document-import-invalid-schema.json";
import {
  installProjectOsSmokeFetchMock,
  PROJECT_OS_SMOKE_PROJECT_ID,
} from "../helpers/install-project-os-smoke-fetch-mock";
import {
  buildInvalidRoadmapImport,
  buildRoadmapImport,
} from "../helpers/roadmap-fixtures";

const visualDir = "/home/zeroed/Coder/inflight-lead-assessment/ai/artifacts/project-os-ai-assisted/visual";

test("Project OS smoke recorre flujo completo hasta READY_TO_START", async ({
  context,
  page,
}) => {
  mkdirSync(visualDir, { recursive: true });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await installProjectOsSmokeFetchMock(page);
  page.on("dialog", (dialog) => dialog.accept());

  expect(validDocumentImport.schemaVersion).toBe("inflight.project.documentation.v1");
  const roadmapImport = buildRoadmapImport(2);
  expect(roadmapImport.schemaVersion).toBe("inflight.project.roadmap.v1");

  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "Proyectos" })).toBeVisible();
  await page.getByRole("button", { name: "Nuevo proyecto" }).click();
  await page.getByLabel("Tipo de proyecto").selectOption("INTERNAL");
  await page.getByLabel("Nombre").fill("Automatización IA / Fase 11");
  await page
    .getByLabel("Descripcion")
    .fill("Smoke completo de Project OS AI Assisted.");
  await expect(page.getByLabel("Key")).toHaveValue("automatizacion-ia-fase-11");
  await page.getByRole("button", { name: "Crear proyecto" }).click();
  await expect(
    page.getByRole("link", { name: "Automatización IA / Fase 11" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Automatización IA / Fase 11" }).click();
  await expect(page).toHaveURL(`/projects/${PROJECT_OS_SMOKE_PROJECT_ID}`);
  await expect(
    page.getByRole("heading", {
      name: "automatizacion-ia-fase-11 · Automatización IA / Fase 11",
    }),
  ).toBeVisible();
  await expect(page.getByText("Preparación Sin preparar")).toBeVisible();
  await assertHubNavigation(page);

  await page.getByRole("link", { name: "Documentación" }).click();
  await expect(
    page.getByRole("heading", { name: "automatizacion-ia-fase-11 · Documentacion" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Preparar entrevista documental" }).click();
  await expect(page.getByText("Prompt documental preparado")).toBeVisible();
  await expect(page.getByText("project-documentation-interview-v1")).toBeVisible();
  await expect(page.getByText("inflight.project.documentation.v1").first()).toBeVisible();

  await page
    .getByRole("textbox", { name: "JSON documental" })
    .fill(JSON.stringify(invalidSchemaDocumentImport, null, 2));
  await page.getByRole("button", { name: "Validar y previsualizar" }).click();
  await expect(page.getByText("$.schemaVersion")).toBeVisible();
  await expect(
    page.getByText("requestId: req-smoke-doc-invalid", { exact: true }),
  ).toBeVisible();

  await page
    .getByRole("textbox", { name: "JSON documental" })
    .fill(JSON.stringify(validDocumentImport, null, 2));
  await page.getByRole("button", { name: "Validar y previsualizar" }).click();
  await expect(page.getByText("Preview listo")).toBeVisible();
  await expect(page.getByLabel("Preview documental")).toContainText(
    "Vision documental importada",
  );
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
  await expect(page.getByText("Vision documental importada").first()).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Vision documental importada" }),
  ).toHaveCount(1);

  await selectDocumentPage(page, "Vision documental importada");
  await page.getByRole("button", { name: "Enviar a revision" }).click();
  await expect(page.getByText("Enviada a revision")).toBeVisible();
  await page.getByRole("button", { name: "Aprobar" }).click();
  await expect(page.getByText("Pagina aprobada", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Crear snapshot de contexto" }).click();
  await expect(page.getByText("Snapshot de contexto creado")).toBeVisible();
  await expect(page.getByText("ctx-smoke-approved-hash")).toBeVisible();
  await page.screenshot({ path: `${visualDir}/project-os-smoke-documentation.png`, fullPage: true });
  await page.reload();
  await expect(page.getByText("ctx-smoke-approved-hash")).toBeVisible();
  await expect(page.getByText("Aprobada").first()).toBeVisible();

  await page.goto(`/projects/${PROJECT_OS_SMOKE_PROJECT_ID}/roadmap`);
  await expect(page.getByRole("heading", { name: "Roadmap · automatizacion-ia-fase-11" })).toBeVisible();
  await page.getByRole("button", { name: "Generar prompt roadmap" }).click();
  await expect(page.getByText("Prompt roadmap preparado")).toBeVisible();
  await expect(page.getByLabel("Prompt roadmap completo")).toContainText(
    "InflightOS does not call any AI provider",
  );
  await page
    .getByLabel("JSON roadmap externo")
    .fill(JSON.stringify(buildInvalidRoadmapImport(), null, 2));
  await page.getByRole("button", { name: "Preview roadmap" }).click();
  await expect(page.getByText("$.schemaVersion")).toBeVisible();
  await expect(
    page.getByText(
      "reasonCode: VALIDATION_FAILED · requestId: req-smoke-roadmap-invalid",
      { exact: true },
    ),
  ).toBeVisible();
  await page.getByLabel("JSON roadmap externo").fill(JSON.stringify(roadmapImport, null, 2));
  await page.getByRole("button", { name: "Preview roadmap" }).click();
  await expect(page.getByText("Preview roadmap listo")).toBeVisible();
  await expect(page.getByText("Roadmap vacio")).toBeVisible();
  await page.getByRole("button", { name: "Commit version" }).click();
  await expect(page.getByText("Roadmap importado")).toBeVisible();
  await page.getByRole("button", { name: "Activar roadmap" }).click();
  await expect(page.getByText("Roadmap activado")).toBeVisible();
  await expect(page.getByText("Roadmap activo · v1")).toBeVisible();
  await expect(page.getByTestId("roadmap-station")).toHaveCount(2);
  await page.screenshot({ path: `${visualDir}/project-os-smoke-roadmap.png`, fullPage: true });
  await page.reload();
  await expect(page.getByText("Roadmap activo · v1")).toBeVisible();
  await expect(page.getByTestId("roadmap-station")).toHaveCount(2);

  await page.goto(`/projects/${PROJECT_OS_SMOKE_PROJECT_ID}/backlog`);
  await expect(page.getByRole("heading", { name: "Backlog · automatizacion-ia-fase-11" })).toBeVisible();
  await page.getByRole("button", { name: "Importar candidatos desde roadmap" }).click();
  await expect(page.getByLabel("Preview backlog")).toBeVisible();
  await expect(page.getByText("2 items por crear")).toBeVisible();
  await expect(page.getByText("Aun no hay backlog persistido")).toBeVisible();
  await page.getByRole("button", { name: "Confirmar backlog" }).click();
  await expect(page.getByText("Backlog importado")).toBeVisible();
  await expect(page.getByTestId("backlog-item-card")).toHaveCount(2);
  await expect(page.getByTestId("backlog-item-card")).toHaveCount(2);
  const firstBacklogCard = page.getByTestId("backlog-item-card").first();
  await firstBacklogCard.getByLabel("Prioridad").fill("5");
  await firstBacklogCard.getByLabel("Estimate valor").fill("13");
  await firstBacklogCard.getByLabel("Status").selectOption("READY");
  await firstBacklogCard.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Backlog actualizado")).toBeVisible();
  await expect(firstBacklogCard.locator('[data-status="READY"]')).toBeVisible();
  await page.screenshot({ path: `${visualDir}/project-os-smoke-backlog.png`, fullPage: true });
  await page.reload();
  await expect(page.getByTestId("backlog-item-card")).toHaveCount(2);
  await expect(page.getByTestId("backlog-item-card").first().locator('[data-status="READY"]')).toBeVisible();

  await page.goto(`/projects/${PROJECT_OS_SMOKE_PROJECT_ID}/scrum`);
  await expect(page.getByRole("heading", { name: "Scrum · automatizacion-ia-fase-11" })).toBeVisible();
  await page.getByLabel("Nombre").fill("Sprint Smoke");
  await page.getByRole("button", { name: "Crear sprint" }).click();
  await expect(page.getByText("Sprint creado")).toBeVisible();
  await page.getByLabel("Candidato backlog 1").check();
  await page.getByRole("button", { name: "Agregar items READY" }).click();
  await expect(page.getByText("Items agregados")).toBeVisible();
  await page.getByRole("button", { name: "Iniciar sprint" }).click();
  await expect(page.getByText("Sprint iniciado")).toBeVisible();
  await page
    .getByTestId("sprint-column-TO_DO")
    .getByText("Candidato backlog 1")
    .locator("..")
    .getByRole("button", { name: "Mover a In Progress" })
    .click();
  await expect(page.getByTestId("sprint-column-IN_PROGRESS")).toContainText("Candidato backlog 1");
  await page
    .getByTestId("sprint-column-IN_PROGRESS")
    .getByText("Candidato backlog 1")
    .locator("..")
    .getByRole("button", { name: "Mover a Review" })
    .click();
  await page
    .getByTestId("sprint-column-REVIEW")
    .getByText("Candidato backlog 1")
    .locator("..")
    .getByRole("button", { name: "Mover a Done" })
    .click();
  await expect(page.getByTestId("sprint-column-DONE")).toContainText("Candidato backlog 1");
  await page.screenshot({ path: `${visualDir}/project-os-smoke-scrum.png`, fullPage: true });
  await page.reload();
  await expect(page.getByTestId("sprint-column-DONE")).toContainText("Candidato backlog 1");
  await page.getByRole("button", { name: "Completar sprint" }).click();
  await expect(page.getByText("Sprint completado")).toBeVisible();

  await page.goto(`/projects/${PROJECT_OS_SMOKE_PROJECT_ID}/activity`);
  await expect(page.getByRole("heading", { name: "Actividad · automatizacion-ia-fase-11" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Documentacion importada" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Snapshot creado" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Roadmap activado" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Backlog importado" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sprint completado" })).toBeVisible();
  await page.screenshot({ path: `${visualDir}/project-os-smoke-activity.png`, fullPage: true });

  await page.goto(`/projects/${PROJECT_OS_SMOKE_PROJECT_ID}/team`);
  await expect(page.getByRole("heading", { name: "Equipo · automatizacion-ia-fase-11" })).toBeVisible();
  await expect(page.getByText("MINIMUM_TEAM_AND_CAPACITY_REQUIRED")).toBeVisible();
  await page.getByLabel("Nombre").first().fill("Ada Smoke");
  await page.getByLabel("Email opcional").fill("ada.smoke@test.dev");
  await page.getByLabel("Rol operativo").selectOption("PROJECT_LEAD");
  await page.getByLabel("Capacidad h/semana").first().fill("32");
  await page.getByRole("button", { name: "Agregar miembro" }).click();
  await expect(page.getByText("Miembro agregado")).toBeVisible();
  await expect(page.getByText("READY_TO_START", { exact: true })).toBeVisible();
  await page.screenshot({ path: `${visualDir}/project-os-smoke-team.png`, fullPage: true });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Ada Smoke" })).toBeVisible();
  await expect(page.getByText("READY_TO_START", { exact: true })).toBeVisible();

  await page.goto(`/projects/forbidden/team`);
  await expect(page.getByText("Tus capacidades actuales no incluyen lectura de team para este proyecto.")).toBeVisible();

  await page.goto(`/projects/${PROJECT_OS_SMOKE_PROJECT_ID}`);
  await expect(page.getByText("Preparación Listo para iniciar")).toBeVisible();
  await expect(page.getByText("MINIMUM_TEAM_READY")).toBeVisible();
  await assertHubNavigation(page);
  await page.screenshot({ path: `${visualDir}/project-os-smoke-hub-ready-to-start.png`, fullPage: true });
});

async function selectDocumentPage(page: import("@playwright/test").Page, title: string) {
  await page
    .getByRole("listitem")
    .filter({ hasText: title })
    .getByRole("button")
    .first()
    .click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
}

async function assertHubNavigation(page: import("@playwright/test").Page) {
  const projectNavigation = page.getByRole("navigation", {
    name: "Navegación interna del proyecto",
  });
  await expect(projectNavigation).toBeVisible();
  for (const label of [
    "Resumen",
    "Documentación",
    "Roadmap",
    "Backlog",
    "Scrum",
    "Equipo",
    "Conexiones",
    "Actividad",
    "Configuración",
  ]) {
    await expect(projectNavigation.getByRole("link", { name: label })).toBeVisible();
  }
}
