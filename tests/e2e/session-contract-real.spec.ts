import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? "http://127.0.0.1:3101";
const BACKEND_ORIGIN = `${BACKEND_API_URL}/api/v1`;
const shouldRunRealBackend = process.env.E2E_REAL_BACKEND === "1";

test.skip(!shouldRunRealBackend, "Set E2E_REAL_BACKEND=1 to run backend-integrated auth session tests.");

test("login real sin refresh requiere setup y luego entra al dashboard", async ({ page, request }) => {
  const seed = randomUUID().split("-")[0] ?? "seed";
  const displayName = `Ops ${seed}`;
  const email = `ops-${seed}-real@inflightos.test`;
  const password = "CorrectHorseBatteryStaple";

  const registerResponse = await request.post(`${BACKEND_ORIGIN}/auth/web/register`, {
    data: {
      displayName,
      email,
      password,
    },
  });
  expect(registerResponse.ok()).toBeTruthy();

  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL("/organization/setup");
  await expect(page.getByRole("heading", { name: "Configura tu organizacion activa" })).toBeVisible();

  const organizationName = `Inflight Org ${seed}`;
  await page.getByLabel("Nombre").fill(organizationName);
  await page.getByLabel("Key \/ slug").fill(`org-${seed}`);
  await page.getByRole("button", { name: "Crear organizacion" }).click();

  await expect(page.getByRole("button", { name: "Creando organizacion..." })).toBeVisible();
  await expect(page).toHaveURL("/dashboard", { timeout: 15000 });
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL("/dashboard");

  await page.getByRole("button", { name: "Cerrar sesion" }).click();
  await expect(page).toHaveURL(/\/login(\?.*)?$/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});
