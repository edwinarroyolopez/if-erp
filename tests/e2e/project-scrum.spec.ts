import { expect, test, type Page } from "@playwright/test";
import { installScrumFetchMock } from "../helpers/install-scrum-fetch-mock";

test("scrum conecta backlog READY a sprint y board persistido", async ({ page }) => {
  await installScrumFetchMock(page);

  await page.goto("/projects/project-1/scrum");
  await expect(page.getByRole("heading", { name: "Scrum · ATLAS-001" })).toBeVisible();
  await expect(page.getByText("No refinado")).toHaveCount(0);

  await page.getByLabel("Nombre").fill("Sprint Persistido");
  await page.getByRole("button", { name: "Crear sprint" }).click();
  await expect(page.getByText("Sprint creado")).toBeVisible();
  await expect(page.getByText("PLANNING").first()).toBeVisible();
  await expect(page.getByText("Planificar y abrir")).toBeVisible();
  await expect(page.getByText("Sprint en planning")).toBeVisible();
  await expect(page.getByRole("button", { name: "Abrir sprint" })).toBeDisabled();
  await expect(page.getByText("No refinado")).toBeVisible();
  await page.getByRole("button", { name: "Marcar READY" }).click();
  await expect(page.getByText("Card lista para sprint")).toBeVisible();

  await page.getByRole("button", { name: "Seleccionar todas" }).click();
  await page.getByLabel("Autenticacion real").check();
  await page.getByLabel("Tablero persistente").check();
  await expect(page.getByRole("button", { name: "Agregar 3 cards al sprint" })).toBeVisible();
  await page.getByRole("button", { name: "Agregar 3 cards al sprint" }).click();
  await expect(page.getByText("Items agregados")).toBeVisible();

  await page.getByRole("button", { name: "Abrir sprint" }).click();
  await expect(page.getByText("Sprint abierto", { exact: true })).toBeVisible();
  await expect(page.getByTestId("scrum-column-todo")).toContainText("Autenticacion real");
  await expect(page.getByTestId("scrum-column-inProgress")).toBeVisible();
  await expect(page.getByTestId("scrum-column-review")).toBeVisible();
  await expect(page.getByTestId("scrum-column-blocked")).toBeVisible();
  await expect(page.getByTestId("scrum-column-done")).toBeVisible();

  await page.getByRole("button", { name: "Ver detalle de Autenticacion real" }).click();
  await expect(page.getByRole("dialog", { name: "Autenticacion real" })).toBeVisible();
  await expect(page.getByText("Criterios de aceptacion")).toBeVisible();
  await page.getByRole("button", { name: "Cerrar modal" }).click();

  await scrumCard(page, "Autenticacion real").getByLabel("Fallback de estado").selectOption("inProgress");
  await expect(page.getByText("Card movida a In Progress")).toBeVisible();
  await expect(page.getByTestId("scrum-column-inProgress")).toContainText("Autenticacion real");

  await scrumCard(page, "Autenticacion real").getByLabel("Fallback de estado").selectOption("review");
  await expect(page.getByTestId("scrum-column-review")).toContainText("Autenticacion real");

  await scrumCard(page, "Autenticacion real").getByLabel("Fallback de estado").selectOption("done");
  await expect(page.getByTestId("scrum-column-done")).toContainText("Autenticacion real");

  await page.reload();
  await expect(page.getByTestId("scrum-column-done")).toContainText("Autenticacion real");

  await page.getByLabel("Nombre").fill("Sprint Bloqueado");
  await page.getByRole("button", { name: "Crear sprint" }).click();
  await expect(page.getByText("Ya existe sprint activo")).toBeVisible();
  await expect(page.getByRole("button", { name: "Abrir sprint" })).toBeDisabled();

  await page.getByRole("button", { name: "Sprint Persistido" }).click();
  await scrumCard(page, "Autenticacion real").getByLabel("Fallback de estado").selectOption("blocked");
  await expect(page.getByText(/requestId: req-scrum-error/)).toBeVisible();

  await page.getByRole("button", { name: "Completar sprint" }).click();
  await expect(page.getByText("Sprint completado")).toBeVisible();
});

function scrumCard(page: Page, title: string) {
  return page.getByRole("button", { name: `Ver detalle de ${title}` }).locator("..").locator("..").locator("..");
}
