import { expect, test } from "@playwright/test";
import { installBacklogFetchMock } from "../helpers/install-backlog-fetch-mock";

test("backlog importa candidatos desde roadmap activo y persiste flujo", async ({
  page,
}) => {
  await installBacklogFetchMock(page);

  await page.goto("/projects/project-1/backlog");
  await expect(
    page.getByRole("heading", { name: "Backlog · ATLAS-001" }),
  ).toBeVisible();
  await expect(page.getByText("Aun no hay backlog persistido")).toBeVisible();
  await expect(page.getByText("Roadmap Atlas 2")).toBeVisible();

  await page
    .getByRole("button", { name: "Importar candidatos desde roadmap" })
    .click();
  await expect(page.getByLabel("Preview backlog")).toBeVisible();
  await expect(page.getByText("2 items por crear")).toBeVisible();
  await expect(page.getByText("Aun no hay backlog persistido")).toBeVisible();

  await page.getByRole("button", { name: "Confirmar backlog" }).click();
  await expect(page.getByText("Backlog importado")).toBeVisible();
  await expect(page.getByTestId("backlog-item-card")).toHaveCount(2);

  await page.reload();
  await expect(page.getByTestId("backlog-item-card")).toHaveCount(2);
  await expect(page.getByText("Milestone 1").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Epic 1" }).first()).toBeVisible();

  const firstCard = page.getByTestId("backlog-item-card").first();
  await firstCard.getByRole("button", { name: /Abrir backlog item/ }).click();
  const editor = page.getByRole("dialog", { name: "Candidato backlog 1" });
  await editor.getByLabel("Prioridad").fill("5");
  await editor.getByLabel("Estimate valor").fill("13");
  await editor.getByLabel("Status").selectOption("READY");
  await editor.getByLabel("Sprint abierto").selectOption({ label: "P1 Reconocimiento" });
  await editor.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Backlog actualizado")).toBeVisible();
  await expect(page.getByText("Item asignado al sprint abierto.")).toBeVisible();
  await expect(page.getByText("Candidato backlog 1").first()).toBeVisible();
  await expect(page.getByText("1 cards asignadas")).toBeVisible();
  await expect(page.getByText("Backlog oficial · suelta aqui para quitar del sprint")).toBeVisible();
  await page.getByRole("button", { name: "Quitar", exact: true }).click();
  await expect(page.getByText("Card devuelta al backlog")).toBeVisible();
  await expect(page.getByText("0 cards asignadas")).toBeVisible();
  await expect(page.getByTestId("backlog-item-card")).toHaveCount(2);

  await page
    .getByTestId("backlog-item-card")
    .first()
    .getByRole("button", { name: /Abrir backlog item/ })
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "Bajar" }).click();
  await expect(page.getByText("Backlog reordenado")).toBeVisible();

  const archiveTarget = page
    .getByTestId("backlog-item-card")
    .filter({ hasText: "Candidato backlog 2" });
  await archiveTarget.getByRole("button", { name: /Abrir backlog item/ }).click();
  await page.getByRole("dialog", { name: "Candidato backlog 2" }).getByRole("button", { name: "Archivar" }).click();
  await expect(page.getByText("Item archivado")).toBeVisible();
  await expect(archiveTarget).toHaveCount(0);

  const remainingCard = page.getByTestId("backlog-item-card").first();
  await remainingCard.getByRole("button", { name: /Abrir backlog item/ }).click();
  const remainingEditor = page.getByRole("dialog").filter({ hasText: "Candidato backlog" });
  await remainingEditor.getByLabel("Titulo").fill("Provocar error");
  await remainingEditor.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText(/requestId: req-backlog-error/)).toBeVisible();
  await expect(page.getByText("Crear sprint")).toHaveCount(0);
  await expect(page.getByText("Sprint activo")).toHaveCount(0);
});
