import { expect, test } from "@playwright/test";
import { installAccessFetchMock } from "../helpers/install-access-fetch-mock";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
});

test("mantiene el contexto del rol y deja superadmin en solo lectura", async ({ page }) => {
  await installAccessFetchMock(page, { scenario: "access" });

  await page.goto("/administration/access");

  await expect(page.getByRole("heading", { name: "Accesos" })).toBeVisible();
  await page.getByRole("option", { name: /Project Manager/ }).click();
  await expect(page.getByRole("heading", { name: "Project Manager" })).toBeVisible();

  await page.getByRole("tab", { name: "Asignar acceso" }).click();
  await page.getByRole("tab", { name: "Roles y permisos" }).click();
  await expect(page.getByRole("heading", { name: "Project Manager" })).toBeVisible();

  await page.getByRole("option", { name: /Super Administrator/ }).click();
  await expect(page.getByText("Rol administrado por el sistema")).toBeVisible();
  await expect(page.getByRole("button", { name: "Guardar cambios" })).toHaveCount(0);
});

test("permite buscar permisos, expandir modulos, usar tri-state y descartar cambios", async ({ page }) => {
  await installAccessFetchMock(page, { scenario: "access" });

  await page.goto("/administration/access");
  await page.getByRole("option", { name: /Developer/ }).click();

  await page.getByRole("button", { name: /Proyectos/ }).click();
  const moduleSelection = page.getByLabel("Seleccionar todo el modulo Proyectos");
  await expect(moduleSelection).toHaveAttribute("aria-checked", "mixed");

  await moduleSelection.click();
  await expect(page.getByText("2 cambios sin guardar")).toBeVisible();

  await page.getByRole("button", { name: "Descartar" }).click();
  await expect(page.getByText("2 cambios sin guardar")).toHaveCount(0);
  await expect(moduleSelection).toHaveAttribute("aria-checked", "mixed");

  await page.getByLabel("Buscar permisos").fill("misiones");
  await expect(page.getByRole("button", { name: /Operaciones de vuelo/ })).toHaveAttribute("aria-expanded", "true");
});

test("guarda cambios y confirma antes de cambiar de rol", async ({ page }) => {
  await installAccessFetchMock(page, { scenario: "access" });

  await page.goto("/administration/access");
  await page.getByRole("option", { name: /Developer/ }).click();
  await page.getByRole("button", { name: /Proyectos/ }).click();
  await page.getByLabel("Seleccionar todo el modulo Proyectos").click();

  await page.getByRole("option", { name: /Project Manager/ }).click();
  await expect(page.getByRole("dialog", { name: /Tienes cambios sin guardar/ })).toBeVisible();

  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(page.getByText("Permisos guardados")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Project Manager" })).toBeVisible();
});

test("mantiene el mensaje de exito al guardar y cambiar de rol", async ({ page }) => {
  await installAccessFetchMock(page, { scenario: "access" });

  await page.goto("/administration/access");
  await page.getByRole("option", { name: /Developer/ }).click();
  await page.getByRole("button", { name: /Proyectos/ }).click();

  await page.getByLabel("Seleccionar todo el modulo Proyectos").click();
  await expect(page.getByText("2 cambios sin guardar")).toBeVisible();

  await page.getByRole("option", { name: /Project Manager/ }).click();
  await expect(page.getByRole("dialog", { name: /Tienes cambios sin guardar/ })).toBeVisible();

  await page.getByRole("button", { name: "Guardar y continuar" }).click();

  await expect(page.getByText("Permisos guardados")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Project Manager" })).toBeVisible();
  await expect(page.getByText("2 cambios sin guardar")).toHaveCount(0);
  await expect(page.getByText("Guardar cambios")).toHaveCount(0);
});

test("mantiene el borrador cuando falla el guardado", async ({ page }) => {
  await installAccessFetchMock(page, { scenario: "access-save-error" });

  await page.goto("/administration/access");
  await page.getByRole("option", { name: /Developer/ }).click();
  await page.getByRole("button", { name: /Proyectos/ }).click();
  await page.getByLabel("Seleccionar todo el modulo Proyectos").click();

  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("No pudimos guardar permisos del rol.")).toBeVisible();
  await expect(page.getByText("2 cambios sin guardar")).toBeVisible();
});

test("crea un rol desde la misma pagina", async ({ page }) => {
  await installAccessFetchMock(page, { scenario: "access" });

  await page.goto("/administration/access");
  await page.getByRole("button", { name: "Nuevo rol" }).click();
  await page.getByLabel("Nombre del rol").fill("QA Auditor");
  await page.getByRole("button", { name: "Copiar permisos de otro rol" }).click();
  await page.getByLabel("Rol de origen").selectOption({ label: "Developer" });
  await page.getByRole("button", { name: "Crear rol" }).click();

  await expect(page.getByText("Rol creado")).toBeVisible();
  await expect(page.getByRole("heading", { name: "QA Auditor" })).toBeVisible();
});

test("informa exito parcial al crear un rol cuando falla el guardado inicial de permisos", async ({ page }) => {
  await installAccessFetchMock(page, { scenario: "access-partial-create" });

  await page.goto("/administration/access");
  await page.getByRole("button", { name: "Nuevo rol" }).click();
  await page.getByLabel("Nombre del rol").fill("QA Partial");
  await page.getByRole("button", { name: "Seleccionar permisos" }).click();
  const dialog = page.getByRole("dialog", { name: "Nuevo rol" });
  await dialog.getByRole("button", { name: /Proyectos/ }).click();
  await dialog.getByLabel("Seleccionar todo el modulo Proyectos").click();
  await dialog.getByRole("button", { name: "Crear rol" }).click();

  await expect(page.getByText("El rol fue creado, pero sus permisos no pudieron guardarse.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "QA Partial" })).toBeVisible();
});

test("busca personas con debounce, soporta teclado y asigna acceso por organizacion y proyecto", async ({ page }) => {
  const accessMock = await installAccessFetchMock(page, { scenario: "access" });

  await page.goto("/administration/access");
  await page.getByRole("tab", { name: "Asignar acceso" }).click();

  const combobox = page.getByRole("combobox", { name: "Usuario" });
  await combobox.focus();
  await page.keyboard.type("ana");
  await page.waitForTimeout(350);

  await expect.poll(() => accessMock.searchCalls.slice()).toEqual(["", "ana"]);

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Ana Ruiz")).toBeVisible();

  await page.getByLabel("Rol").selectOption({ label: "Developer" });
  await expect(page.getByText("Asignaras Developer a Ana Ruiz en toda la organizacion.")).toBeVisible();
  await page.getByRole("button", { name: "Asignar acceso" }).click();
  await expect(page.getByText("Acceso asignado")).toBeVisible();

  await page.getByLabel("Rol").selectOption({ label: "Project Manager" });
  await page.getByRole("button", { name: "Proyecto" }).click();
  await page.getByLabel("Proyecto").selectOption({ label: "Torre Norte" });
  await expect(page.getByText("Asignaras Project Manager a Ana Ruiz en Proyecto Torre Norte.")).toBeVisible();
  await page.getByRole("button", { name: "Asignar acceso" }).click();

  await expect(page.getByText("Proyecto · Torre Norte")).toBeVisible();
});

test("resuelve el flujo movil lista a detalle y volver", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  await page.addInitScript(() => window.localStorage.clear());
  await installAccessFetchMock(page, { scenario: "access" });
  await page.goto("http://127.0.0.1:3200/administration/access");

  await page.getByRole("option", { name: /Developer/ }).click();
  await expect(page.getByRole("button", { name: "Volver a roles" })).toBeVisible();
  await page.getByRole("button", { name: "Volver a roles" }).click();
  await expect(page.getByRole("option", { name: /Project Manager/ })).toBeVisible();

  await context.close();
});
