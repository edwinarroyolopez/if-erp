# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/product.spec.ts >> completa una mision con confirmacion real
- Location: tests/e2e/product.spec.ts:40:5

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Completar mision' })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - generic [ref=e9]:
          - text: Inflight
          - emphasis [ref=e10]: OS
        - generic [ref=e11]: Operational ERP
      - group "Cambiar tema" [ref=e12]:
        - button "Activar tema claro" [ref=e13] [cursor=pointer]:
          - img [ref=e14]
        - button "Activar tema oscuro" [pressed] [ref=e17] [cursor=pointer]:
          - img [ref=e18]
    - generic [ref=e20]:
      - heading "Inicia sesion" [level=1] [ref=e21]
      - paragraph [ref=e22]: Accede al contexto operativo y recupera tu sesion web segura.
    - generic [ref=e23]:
      - generic [ref=e24]:
        - generic [ref=e25]:
          - generic [ref=e26]: Correo
          - generic [ref=e27]: Requerido
        - textbox "Correo Requerido" [active] [ref=e28]
      - generic [ref=e29]:
        - generic [ref=e30]:
          - generic [ref=e31]: Contrasena
          - generic [ref=e32]: Requerido
        - generic [ref=e33]:
          - textbox "Contrasena Requerido" [ref=e34]
          - button "Mostrar contrasena" [ref=e35] [cursor=pointer]:
            - generic [ref=e36]: Mostrar
      - button "Entrar" [ref=e37] [cursor=pointer]:
        - generic [ref=e38]: Entrar
  - alert [ref=e39]
```

# Test source

```ts
  1   | import { expect, test } from "@playwright/test";
  2   | 
  3   | test.beforeEach(async ({ page }) => {
  4   |   await page.addInitScript(() => window.localStorage.clear());
  5   | });
  6   | 
  7   | test("redirects a login desde una ruta protegida sin refresh valido", async ({ page }) => {
  8   |   await installProductFetchMock(page, { scenario: "anonymous" });
  9   | 
  10  |   await page.goto("/dashboard");
  11  | 
  12  |   await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  13  |   await expect(page.getByRole("heading", { name: "Inicia sesion" })).toBeVisible();
  14  | });
  15  | 
  16  | test("inicia sesion valido y entra al dashboard", async ({ page }) => {
  17  |   await installProductFetchMock(page, { scenario: "dashboard" });
  18  | 
  19  |   await page.goto("/login");
  20  |   await page.getByLabel("Correo").fill("ops@inflightos.test");
  21  |   await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  22  |   await page.getByRole("button", { name: "Entrar" }).click();
  23  | 
  24  |   await expect(page).toHaveURL("/dashboard");
  25  |   await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  26  | });
  27  | 
  28  | test("envia al setup cuando la sesion no tiene organizacion activa", async ({ page }) => {
  29  |   await installProductFetchMock(page, { scenario: "setup" });
  30  | 
  31  |   await page.goto("/login");
  32  |   await page.getByLabel("Correo").fill("ops@inflightos.test");
  33  |   await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  34  |   await page.getByRole("button", { name: "Entrar" }).click();
  35  | 
  36  |   await expect(page).toHaveURL("/organization/setup");
  37  |   await expect(page.getByRole("heading", { name: "Configura tu organizacion activa" })).toBeVisible();
  38  | });
  39  | 
  40  | test("completa una mision con confirmacion real", async ({ page }) => {
  41  |   await installProductFetchMock(page, { scenario: "mission" });
  42  | 
  43  |   await page.goto("/login");
  44  |   await page.getByLabel("Correo").fill("ops@inflightos.test");
  45  |   await page.locator('input[autocomplete="current-password"]').fill("CorrectHorseBatteryStaple");
  46  |   await page.getByRole("button", { name: "Entrar" }).click();
  47  | 
  48  |   await page.goto("/missions/mission-1");
> 49  |   await page.getByRole("button", { name: "Completar mision" }).click();
      |                                                                ^ Error: locator.click: Test timeout of 120000ms exceeded.
  50  |   await page.getByRole("button", { name: "Completar mision" }).last().click();
  51  | 
  52  |   await expect(page.getByText("La mision se completo correctamente.")).toBeVisible();
  53  | });
  54  | 
  55  | async function installProductFetchMock(
  56  |   page: import("@playwright/test").Page,
  57  |   input: { scenario: "anonymous" | "dashboard" | "setup" | "mission" },
  58  | ) {
  59  |   await page.addInitScript(
  60  |     ({ scenario }) => {
  61  |       const baseUser = () => ({
  62  |         id: "user-1",
  63  |         email: "ops@inflightos.test",
  64  |         displayName: "Ops User",
  65  |         status: "ACTIVE",
  66  |         sessionVersion: 1,
  67  |         authorizationVersion: 1,
  68  |       });
  69  | 
  70  |       const moduleCapabilitiesByScenario: Record<string, string[]> = {
  71  |         anonymous: [],
  72  |         dashboard: [
  73  |           "crm.client.read",
  74  |           "projects.project.read",
  75  |           "flight.mission.read",
  76  |           "image.media_batch.read",
  77  |           "deliverables.deliverable.read",
  78  |           "finance.invoice.read",
  79  |         ],
  80  |         setup: ["crm.client.read"],
  81  |         mission: ["flight.mission.read", "flight.mission.complete"],
  82  |       };
  83  | 
  84  |       const activeOrganizationIdByScenario: Record<string, string | null> = {
  85  |         anonymous: null,
  86  |         dashboard: "org-1",
  87  |         setup: null,
  88  |         mission: "org-1",
  89  |       };
  90  | 
  91  |       window.fetch = async (input, init) => {
  92  |         const request = input instanceof Request ? input : new Request(String(input), init);
  93  |         const url = new URL(request.url, window.location.origin);
  94  |         const path = `${url.pathname}${url.search}`;
  95  |         const activeOrganizationId = activeOrganizationIdByScenario[scenario];
  96  |         const json = (body: unknown, status = 200) =>
  97  |           new Response(JSON.stringify(body), {
  98  |             status,
  99  |             headers: {
  100 |               "Content-Type": "application/json",
  101 |             },
  102 |           });
  103 | 
  104 |         if (path.endsWith("/api/v1/auth/web/refresh")) {
  105 |           return json(
  106 |             {
  107 |               statusCode: 401,
  108 |               reasonCode: "AUTH_REFRESH_INVALID",
  109 |               message: "Refresh invalid",
  110 |             },
  111 |             401,
  112 |           );
  113 |         }
  114 | 
  115 |         if (path.endsWith("/api/v1/auth/web/login")) {
  116 |           return json({
  117 |             user: baseUser(),
  118 |             accessToken: "access-token-1",
  119 |             sessionId: "session-1",
  120 |           });
  121 |         }
  122 | 
  123 |         if (path.endsWith("/api/v1/auth/me")) {
  124 |           return json({
  125 |             user: baseUser(),
  126 |             session: {
  127 |               sessionId: "session-1",
  128 |               sessionKind: "HUMAN",
  129 |               activeOrganizationId,
  130 |               readOnly: false,
  131 |             },
  132 |           });
  133 |         }
  134 | 
  135 |         if (path.endsWith("/api/v1/auth/capabilities")) {
  136 |           return json({
  137 |             activeOrganizationId,
  138 |             readOnly: false,
  139 |             moduleCapabilities: moduleCapabilitiesByScenario[scenario],
  140 |           });
  141 |         }
  142 | 
  143 |         if (path.endsWith("/api/v1/organizations/me")) {
  144 |           return json({
  145 |             items: [
  146 |               {
  147 |                 id: "org-1",
  148 |                 key: "flight-automation",
  149 |                 name: "Flight Automation LLC",
```