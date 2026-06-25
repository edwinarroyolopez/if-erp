import { expect, test } from "@playwright/test";
import { installActivityFetchMock } from "../helpers/install-activity-fetch-mock";

test("activity muestra timeline auditado con filtros y paginacion", async ({ page }) => {
  await installActivityFetchMock(page);

  await page.goto("/projects/project-1/activity");
  await expect(page.getByRole("heading", { name: "Actividad · ATLAS-001" })).toBeVisible();
  await expect(page.getByText("Timeline read-only derivado del audit trail existente.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Card movida en Scrum" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Backlog importado" })).toBeVisible();
  await expect(page.getByText(/token|secret|cookie|stack/i)).toHaveCount(0);

  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByRole("heading", { name: "Roadmap activado" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pagina documental aprobada" })).toBeVisible();
  await page.getByRole("button", { name: "Anterior" }).click();
  await expect(page.getByRole("heading", { name: "Card movida en Scrum" })).toBeVisible();

  await page.getByLabel("Filtrar por recurso").selectOption("ROADMAP");
  await expect(page.getByRole("heading", { name: "Roadmap activado" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Card movida en Scrum" })).toHaveCount(0);

  await page.getByLabel("Filtrar por tipo de evento").selectOption("DOCUMENT_PAGE_APPROVED");
  await expect(page.getByText("Sin actividad")).toBeVisible();
  await page.getByLabel("Filtrar por recurso").selectOption("");
  await expect(page.getByRole("heading", { name: "Pagina documental aprobada" })).toBeVisible();
});

test("project hub enlaza activity real y 403 muestra permiso denegado", async ({ page }) => {
  await installActivityFetchMock(page);

  await page.goto("/projects/project-1");
  await expect(page.getByText("Actividad")).toBeVisible();
  await expect(page.getByText("Timeline auditado real para trazabilidad visible.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Actividad/ })).toBeVisible();

  await page.getByRole("link", { name: /Actividad/ }).click();
  await expect(page.getByRole("heading", { name: "Actividad · ATLAS-001" })).toBeVisible();

  await page.goto("/projects/forbidden/activity");
  await expect(page.getByText("Tus capacidades actuales no incluyen lectura de activity para este proyecto.")).toBeVisible();
});
