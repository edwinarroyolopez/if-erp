import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? "http://127.0.0.1:7000";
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

test("crea un proyecto tras refresh automatico y lo mantiene tras reload", async ({ page, request }) => {
  const seed = randomUUID().split("-")[0] ?? "seed";
  const displayName = `Projects ${seed}`;
  const email = `projects-${seed}-real@inflightos.test`;
  const password = "CorrectHorseBatteryStaple";

  const registerResponse = await request.post(`${BACKEND_ORIGIN}/auth/native/register`, {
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

  const organizationName = `Inflight Org ${seed}`;
  await page.getByLabel("Nombre").fill(organizationName);
  await page.getByLabel("Key / slug").fill(`org-${seed}`);
  await page.getByRole("button", { name: "Crear organizacion" }).click();
  await expect(page).toHaveURL("/dashboard", { timeout: 15000 });
  await expect(page.getByText(organizationName)).toBeVisible();

  const nativeLoginResponse = await request.post(`${BACKEND_ORIGIN}/auth/native/login`, {
    data: { email, password },
  });
  expect(nativeLoginResponse.ok()).toBeTruthy();
  const nativeLogin = await nativeLoginResponse.json();

  const organizationsResponse = await request.get(`${BACKEND_ORIGIN}/organizations/me`, {
    headers: {
      Authorization: `Bearer ${nativeLogin.accessToken as string}`,
    },
  });
  expect(organizationsResponse.ok()).toBeTruthy();
  const organizationsBody = await organizationsResponse.json();
  const organizationId = organizationsBody.items[0]?.id as string;

  const activeLoginResponse = await request.post(`${BACKEND_ORIGIN}/auth/native/login`, {
    data: {
      email,
      password,
      activeOrganizationId: organizationId,
    },
  });
  expect(activeLoginResponse.ok()).toBeTruthy();
  const activeLogin = await activeLoginResponse.json();
  const activeAccessToken = activeLogin.accessToken as string;

  const clientResponse = await request.post(`${BACKEND_ORIGIN}/clients`, {
    headers: {
      Authorization: `Bearer ${activeAccessToken}`,
    },
    data: {
      organizationId,
      key: `client-${seed}`,
      name: `Client ${seed}`,
    },
  });
  expect(clientResponse.ok()).toBeTruthy();
  const clientBody = await clientResponse.json();

  const roleResponse = await request.post(`${BACKEND_ORIGIN}/roles`, {
    headers: {
      Authorization: `Bearer ${activeAccessToken}`,
    },
    data: {
      organizationId,
      key: `TMP${seed}`.toUpperCase(),
      name: `Temp Role ${seed}`,
    },
  });
  expect(roleResponse.ok()).toBeTruthy();
  const roleBody = await roleResponse.json();

  let refreshRequestCount = 0;
  let projectRequestCount = 0;
  let refreshSuccessCount = 0;
  let projectCreateSuccessCount = 0;

  page.on("request", (browserRequest) => {
    if (browserRequest.url().endsWith("/api/v1/auth/web/refresh")) {
      refreshRequestCount += 1;
    }
    if (browserRequest.url().endsWith("/api/v1/projects") && browserRequest.method() === "POST") {
      projectRequestCount += 1;
    }
  });
  page.on("response", (browserResponse) => {
    if (browserResponse.url().endsWith("/api/v1/auth/web/refresh") && browserResponse.status() === 201) {
      refreshSuccessCount += 1;
    }
    if (browserResponse.url().endsWith("/api/v1/projects") && browserResponse.request().method() === "POST" && browserResponse.status() === 201) {
      projectCreateSuccessCount += 1;
    }
  });

  await page.getByRole("navigation").getByRole("link", { name: "Proyectos" }).click();
  await expect(page).toHaveURL("/projects");
  await expect(page.getByRole("button", { name: "Nuevo proyecto" })).toBeVisible();

  const assignRoleResponse = await request.post(`${BACKEND_ORIGIN}/role-assignments`, {
    headers: {
      Authorization: `Bearer ${activeAccessToken}`,
    },
    data: {
      organizationId,
      principalId: nativeLogin.user.id as string,
      roleId: roleBody.id as string,
      scopeType: "ORGANIZATION",
      scopeId: organizationId,
    },
  });
  expect(assignRoleResponse.ok()).toBeTruthy();

  await page.getByRole("button", { name: "Nuevo proyecto" }).click();
  await page.evaluate((clientId) => {
    const select = document.querySelector("select");
    if (!(select instanceof HTMLSelectElement)) {
      throw new Error("project client select not found");
    }

    let option = Array.from(select.options).find((candidate) => candidate.value === clientId);
    if (!option) {
      option = new Option("Injected client", clientId);
      select.add(option);
    }

    select.value = clientId;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }, clientBody.id as string);
  await page.getByLabel("Nombre").fill(`Project ${seed}`);
  await page.getByLabel("Key").fill(`project-${seed}`);
  await page.getByRole("button", { name: "Crear proyecto" }).click();

  await expect(page.getByRole("link", { name: `Project ${seed}` })).toBeVisible({ timeout: 15000 });
  expect(refreshRequestCount).toBe(1);
  expect(refreshSuccessCount).toBe(1);
  expect(projectRequestCount).toBe(2);
  expect(projectCreateSuccessCount).toBe(1);

  await page.getByRole("link", { name: `Project ${seed}` }).click();
  await expect(page).toHaveURL(/\/projects\//);
  await page.reload();
  await expect(page).toHaveURL(/\/projects\//);
  await expect(page.getByText(`PROJECT-${seed.toUpperCase()} · Project ${seed}`)).toBeVisible();

  const refreshedLoginResponse = await request.post(`${BACKEND_ORIGIN}/auth/native/login`, {
    data: {
      email,
      password,
      activeOrganizationId: organizationId,
    },
  });
  expect(refreshedLoginResponse.ok()).toBeTruthy();
  const refreshedLogin = await refreshedLoginResponse.json();
  const projectsResponse = await request.get(`${BACKEND_ORIGIN}/projects`, {
    headers: {
      Authorization: `Bearer ${refreshedLogin.accessToken as string}`,
    },
  });
  expect(projectsResponse.ok()).toBeTruthy();
  const projectsBody = await projectsResponse.json();
  expect(
    projectsBody.items.filter((project: { key: string }) => project.key === `PROJECT-${seed.toUpperCase()}`),
  ).toHaveLength(1);
});
