import { expect, test } from "@playwright/test";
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

  await page.getByLabel("Autenticacion real").check();
  await page.getByLabel("Tablero persistente").check();
  await page.getByRole("button", { name: "Agregar items READY" }).click();
  await expect(page.getByText("Items agregados")).toBeVisible();

  await page.getByRole("button", { name: "Iniciar sprint" }).click();
  await expect(page.getByText("Sprint iniciado")).toBeVisible();
  await expect(page.getByTestId("sprint-column-TO_DO")).toContainText("Autenticacion real");
  await expect(page.getByTestId("sprint-column-IN_PROGRESS")).toBeVisible();
  await expect(page.getByTestId("sprint-column-REVIEW")).toBeVisible();
  await expect(page.getByTestId("sprint-column-BLOCKED")).toBeVisible();
  await expect(page.getByTestId("sprint-column-DONE")).toBeVisible();

  await page
    .getByTestId("sprint-column-TO_DO")
    .getByText("Autenticacion real")
    .locator("..")
    .getByRole("button", { name: "Mover a In Progress" })
    .click();
  await expect(page.getByText("Card movida a In Progress")).toBeVisible();
  await expect(page.getByTestId("sprint-column-IN_PROGRESS")).toContainText("Autenticacion real");

  await page
    .getByTestId("sprint-column-IN_PROGRESS")
    .getByText("Autenticacion real")
    .locator("..")
    .getByRole("button", { name: "Mover a Review" })
    .click();
  await expect(page.getByTestId("sprint-column-REVIEW")).toContainText("Autenticacion real");

  await page
    .getByTestId("sprint-column-REVIEW")
    .getByText("Autenticacion real")
    .locator("..")
    .getByRole("button", { name: "Mover a Done" })
    .click();
  await expect(page.getByTestId("sprint-column-DONE")).toContainText("Autenticacion real");

  await page.reload();
  await expect(page.getByTestId("sprint-column-DONE")).toContainText("Autenticacion real");

  await page.getByLabel("Nombre").fill("Sprint Bloqueado");
  await page.getByRole("button", { name: "Crear sprint" }).click();
  await expect(page.getByText("Ya existe sprint activo")).toBeVisible();
  await expect(page.getByRole("button", { name: "Iniciar sprint" })).toBeDisabled();

  await page.getByRole("button", { name: "Sprint Persistido" }).click();
  await page
    .getByTestId("sprint-column-DONE")
    .getByText("Autenticacion real")
    .locator("..")
    .getByRole("button", { name: "Mover a Blocked" })
    .click();
  await expect(page.getByText(/requestId: req-scrum-error/)).toBeVisible();

  await page.getByRole("button", { name: "Completar sprint" }).click();
  await expect(page.getByText("Sprint completado")).toBeVisible();
});
