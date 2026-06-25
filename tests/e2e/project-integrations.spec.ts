import { expect, test } from "@playwright/test";
import { installIntegrationsFetchMock } from "../helpers/install-integrations-fetch-mock";

test("Project Hub navega a conexiones y muestra empty state", async ({ page }) => {
  await installIntegrationsFetchMock(page, "empty");

  await page.goto("/projects/project-1");
  const projectNavigation = page.getByRole("navigation", {
    name: "Navegación interna del proyecto",
  });
  await projectNavigation.getByRole("link", { name: "Conexiones" }).click();

  await expect(page).toHaveURL("/projects/project-1/integrations");
  await expect(
    page.getByRole("heading", { name: "Conexiones · ATLAS-001" }),
  ).toBeVisible();
  await expect(
    page.getByText("Aun no hay conectores vinculados"),
  ).toBeVisible();
});

test("conecta sin revelar API key completa", async ({ page }) => {
  await installIntegrationsFetchMock(page, "connect-success");

  await page.goto("/projects/project-1/integrations");
  await page.getByLabel("Host").fill("https://connectors.internal");
  await page.getByLabel("API key").fill("ifc_live_test_redacted");
  await page.getByRole("button", { name: "Conectar" }).click();

  await expect(page.getByText("Conector conectado")).toBeVisible();
  await expect(page.getByLabel("API key")).toHaveValue("");
  await expect(page.getByText("ifc_live_test_redacted")).toHaveCount(0);
  await expect(page.getByText(/ifc_live_abc/).first()).toBeVisible();
  await expect(page.getByText("List issues")).toBeVisible();
});

test("error de projectKey muestra requestId visible", async ({ page }) => {
  await installIntegrationsFetchMock(page, "connect-error");

  await page.goto("/projects/project-1/integrations");
  await page.getByLabel("Project key").fill("WRONG-001");
  await page.getByLabel("Host").fill("https://connectors.internal");
  await page.getByLabel("API key").fill("ifc_live_test_redacted");
  await page.getByRole("button", { name: "Conectar" }).click();

  await expect(
    page.getByText(/requestId: req-integrations-mismatch/),
  ).toBeVisible();
  await expect(page.getByText("ifc_live_test_redacted")).toHaveCount(0);
});

test("blocked no muestra endpoints runtime", async ({ page }) => {
  await installIntegrationsFetchMock(page, "blocked");

  await page.goto("/projects/project-1/integrations");
  await expect(page.getByText("Bloqueado").first()).toBeVisible();
  await expect(page.getByText(/blockedReason: Remote quota exceeded/).first()).toBeVisible();
  await expect(page.getByText("List issues")).toHaveCount(0);
});

test("sync revoked no muestra endpoints runtime", async ({ page }) => {
  await installIntegrationsFetchMock(page, "sync-revoked");

  await page.goto("/projects/project-1/integrations");
  await page.getByRole("button", { name: "Sincronizar" }).click();
  await expect(page.getByText("Conector revocado").first()).toBeVisible();
  await expect(page.getByText(/revokeReason: Remote token revoked/).first()).toBeVisible();
  await expect(page.getByText("List issues")).toHaveCount(0);
});

test("403 por permisos muestra estado de permiso", async ({ page }) => {
  await installIntegrationsFetchMock(page, "forbidden");

  await page.goto("/projects/project-1/integrations");
  await expect(
    page.getByText("Tus capacidades actuales no incluyen lectura de integraciones"),
  ).toBeVisible();
});

test("carga correctamente en mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installIntegrationsFetchMock(page, "connect-success");

  await page.goto("/projects/project-1/integrations");
  await expect(
    page.getByRole("heading", { name: "Conexiones · ATLAS-001" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Conectar" })).toBeVisible();
});
