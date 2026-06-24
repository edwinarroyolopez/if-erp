import path from "node:path";
import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { installAccessFetchMock } from "../helpers/install-access-fetch-mock";

const artifactDir = path.resolve(__dirname, "../../../ai/artifacts/access-page-ux/visual");

test.beforeEach(async ({ page }) => {
  mkdirSync(artifactDir, { recursive: true });
  await page.addInitScript(() => window.localStorage.clear());
  await installAccessFetchMock(page, { scenario: "access" });
});

test("captures access page evidence across states and themes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/administration/access");

  await page.screenshot({ path: path.join(artifactDir, "roles-permissions-desktop-light.png"), fullPage: true });

  await page.getByRole("option", { name: /Developer/ }).click();
  await expect(page.getByRole("heading", { name: "Developer" })).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "role-normal-selected-light.png"), fullPage: true });

  await page.getByRole("button", { name: /Proyectos/ }).click();
  await page.screenshot({ path: path.join(artifactDir, "module-expanded-light.png"), fullPage: true });

  await page.getByLabel("Seleccionar todo el modulo Proyectos").click();
  await expect(page.getByText("2 cambios sin guardar")).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "pending-changes-light.png"), fullPage: true });

  await page.getByRole("option", { name: /Super Administrator/ }).click();
  await page.screenshot({ path: path.join(artifactDir, "superadmin-light.png"), fullPage: true });

  const unsavedDialog = page.getByRole("dialog", { name: "Tienes cambios sin guardar." });
  if (await unsavedDialog.isVisible()) {
    await page.getByRole("button", { name: "Descartar cambios" }).click();
    await expect(unsavedDialog).toBeHidden();
  }

  await page.getByRole("button", { name: "Nuevo rol" }).click();
  await expect(page.getByRole("dialog", { name: "Nuevo rol" })).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "create-role-light.png"), fullPage: true });
  await page.getByRole("button", { name: "Cancelar" }).click();

  await page.getByRole("tab", { name: "Asignar acceso" }).click();
  await page.screenshot({ path: path.join(artifactDir, "assign-access-light.png"), fullPage: true });

  const combobox = page.getByRole("combobox", { name: "Usuario" });
  await combobox.focus();
  await page.keyboard.type("ana");
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(artifactDir, "user-combobox-open-light.png"), fullPage: true });

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.getByLabel("Rol").selectOption({ label: "Project Manager" });
  await page.getByRole("button", { name: "Proyecto" }).click();
  await page.getByLabel("Proyecto").selectOption({ label: "Torre Norte" });
  await page.screenshot({ path: path.join(artifactDir, "assignment-project-light.png"), fullPage: true });

  await page.getByRole("button", { name: "Activar tema oscuro" }).click();
  await page.screenshot({ path: path.join(artifactDir, "assign-access-dark.png"), fullPage: true });

  await page.getByRole("button", { name: "Activar tema claro" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/administration/access");
  await page.getByRole("option", { name: /Developer/ }).click();
  await expect(page.getByRole("button", { name: "Volver a roles" })).toBeVisible();
  await page.screenshot({ path: path.join(artifactDir, "mobile-light.png"), fullPage: true });
});
