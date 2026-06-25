import { expect, test } from "@playwright/test";
import { installTeamFetchMock } from "../helpers/install-team-fetch-mock";

test("team gestiona miembros, capacidad y readiness final", async ({ page }) => {
  await installTeamFetchMock(page);
  page.on("dialog", (dialog) => dialog.accept());

  await page.goto("/projects/project-1/team");
  await expect(page.getByRole("heading", { name: "Equipo · ATLAS-001" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Crear equipo/ })).toBeVisible();

  await page.getByRole("button", { name: /Ver equipo/ }).click();
  await expect(page.getByText("Sin equipo operativo")).toBeVisible();
  await expect(page.getByText("MINIMUM_TEAM_AND_CAPACITY_REQUIRED")).toBeVisible();

  await page.getByRole("button", { name: /Crear equipo/ }).click();

  await page.getByLabel("Nombre").first().fill("Ada Lovelace");
  await page.getByLabel("Email opcional").fill("ada@test.dev");
  await page.getByLabel("Rol operativo").selectOption("PROJECT_LEAD");
  await page.getByLabel("Capacidad h/semana").first().fill("32");
  await page.getByRole("button", { name: "Agregar miembro" }).click();

  await expect(page.getByText("Miembro agregado")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ada Lovelace" })).toBeVisible();
  await expect(page.getByText("1 miembros · 32 h/semana activas")).toBeVisible();
  await expect(page.getByText("READY_TO_START", { exact: true })).toBeVisible();
  await expect(page.getByText("MINIMUM_TEAM_READY")).toBeVisible();

  const memberCard = page.locator("article").filter({ hasText: "Ada Lovelace" });
  await memberCard.getByLabel("Nombre").fill("Ada L.");
  await memberCard.getByRole("combobox").selectOption("ENGINEER");
  await memberCard.getByLabel("Capacidad h/semana").fill("40");
  await page.getByRole("button", { name: "Guardar cambios" }).click();

  await expect(page.getByText("Miembro actualizado")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ada L." })).toBeVisible();
  await expect(page.getByText("1 miembros · 40 h/semana activas")).toBeVisible();

  await page.getByRole("button", { name: "Desactivar" }).click();
  await expect(page.getByText("Miembro desactivado")).toBeVisible();
  await expect(page.getByText("1 miembros · 0 h/semana activas")).toBeVisible();
  await expect(page.getByText("BACKLOG_READY")).toBeVisible();

  await page.getByRole("button", { name: "Activar", exact: true }).click();
  await expect(page.getByText("Miembro activado")).toBeVisible();
  await expect(page.getByText("READY_TO_START", { exact: true })).toBeVisible();
});

test("team genera prompt e inserta equipo desde JSON IA", async ({ page }) => {
  await installTeamFetchMock(page);

  await page.goto("/projects/project-1/team");
  await page.getByLabel("Cargo 1").fill("Backend Developer");
  await page.getByLabel("Cantidad 1").fill("2");
  await page.getByRole("button", { name: "Generar prompt" }).click();

  await expect(page.getByLabel("Prompt para IA externa")).toHaveValue(/2 x Backend Developer/);
  await expect(page.getByLabel("Prompt para IA externa")).toHaveValue(/members/);
  await expect(page.getByLabel("Prompt para IA externa")).toHaveValue(/email debe contener solo la direccion de correo/);
  await expect(page.getByLabel("Prompt para IA externa")).toHaveValue(/No uses enlaces, mailto, HTML, corchetes ni parentesis en email/);

  await page.getByLabel("JSON devuelto por IA").fill(JSON.stringify({
    members: [
      {
        displayName: "Grace Hopper",
        email: "grace.hopper@example.com",
        role: "ENGINEER",
        capacity: 20,
        status: "ACTIVE",
      },
      {
        displayName: "Katherine Johnson",
        email: "katherine.johnson@example.com",
        role: "ENGINEER",
        capacity: 20,
        status: "ACTIVE",
      },
    ],
  }));
  await page.getByRole("button", { name: "Validar e insertar equipo" }).click();

  await expect(page.getByText("Equipo generado insertado")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Grace Hopper" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Katherine Johnson" })).toBeVisible();
  await expect(page.getByText("2 miembros · 40 h/semana activas")).toBeVisible();
});

test("project hub enlaza team real y 403 muestra permiso denegado", async ({ page }) => {
  await installTeamFetchMock(page);

  await page.goto("/projects/project-1");
  await expect(page.getByText("Estado operativo y preparación del proyecto.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Equipo/ })).toBeVisible();

  await page.getByRole("link", { name: /Equipo/ }).click();
  await expect(page.getByRole("heading", { name: "Equipo · ATLAS-001" })).toBeVisible();

  await page.goto("/projects/forbidden/team");
  await expect(page.getByText("Tus capacidades actuales no incluyen lectura de team para este proyecto.")).toBeVisible();
});
