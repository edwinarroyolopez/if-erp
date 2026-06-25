import { expect, test } from "@playwright/test";
import { installRoadmapFetchMock } from "../helpers/install-roadmap-fetch-mock";
import {
  buildInvalidRoadmapImport,
  buildRoadmapImport,
} from "../helpers/roadmap-fixtures";

test("roadmap importa JSON externo, preview no escribe, commit activa y persiste", async ({
  page,
}) => {
  await installRoadmapFetchMock(page);

  await page.goto("/projects/project-1/roadmap");
  await expect(
    page.getByRole("heading", { name: "Roadmap · ATLAS-001" }),
  ).toBeVisible();
  await expect(page.getByText("Roadmap vacio")).toBeVisible();

  await page
    .getByLabel("Borrador roadmap opcional")
    .fill("Roadmap draft 30/90/180/365 para Atlas.");
  await page.getByRole("button", { name: "Generar prompt roadmap" }).click();
  await expect(page.getByText("Prompt roadmap preparado")).toBeVisible();
  await expect(page.getByLabel("Prompt roadmap completo")).toContainText(
    "InflightOS does not call any AI provider",
  );
  await expect(page.getByLabel("Prompt roadmap completo")).toContainText(
    "Approved source pages:",
  );
  await expect(page.getByLabel("Prompt roadmap completo")).toContainText(
    "Contexto documental aprobado del proyecto Atlas.",
  );
  await expect(page.getByLabel("Prompt roadmap completo")).toContainText(
    "Roadmap draft 30/90/180/365 para Atlas.",
  );

  await page
    .getByLabel("JSON roadmap externo")
    .fill(JSON.stringify(buildRoadmapImport(6), null, 2));
  await page.getByRole("button", { name: "Preview roadmap" }).click();
  await expect(page.getByText("Preview roadmap listo")).toBeVisible();
  await expect(
    page.getByText("Preview: 6 milestones · 6 epics · 6 candidatos backlog"),
  ).toBeVisible();
  await expect(page.getByText("Roadmap vacio")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Commit version" }),
  ).toBeEnabled();

  await page.getByRole("button", { name: "Commit version" }).click();
  await expect(page.getByText("Roadmap importado")).toBeVisible();
  await expect(page.getByText("Roadmap vacio")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Activar roadmap" }),
  ).toBeEnabled();

  await page.getByRole("button", { name: "Activar roadmap" }).click();
  await expect(page.getByText("Roadmap activado")).toBeVisible();
  await expect(page.getByText("Roadmap activo · v1")).toBeVisible();
  await expect(
    page.getByRole("heading").filter({ hasText: "Roadmap Atlas 6" }),
  ).toBeVisible();
  await expect(page.getByTestId("roadmap-station")).toHaveCount(6);

  await page.reload();
  await expect(page.getByText("Roadmap activo · v1")).toBeVisible();
  await expect(page.getByTestId("roadmap-station")).toHaveCount(6);

  await page
    .getByLabel("JSON roadmap externo")
    .fill(JSON.stringify(buildInvalidRoadmapImport(), null, 2));
  await page.getByRole("button", { name: "Preview roadmap" }).click();
  await expect(page.getByText("$.schemaVersion")).toBeVisible();
  await expect(page.getByText(/requestId: req-roadmap-invalid/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Commit version" }),
  ).toBeDisabled();
});
