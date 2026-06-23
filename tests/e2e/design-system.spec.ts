import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/design-system");
});

test("navigates forms, lists and Scrum interactions", async ({ page }) => {
  await page.getByRole("link", { name: "Form Primitives" }).click();
  await expect(page.locator("#form-primitives")).toBeFocused();

  await page.getByRole("link", { name: "Lists" }).click();
  await expect(page.locator("#lists")).toBeFocused();

  await page.getByRole("link", { name: "Scrum Board" }).click();
  await expect(page.locator("#scrum-board")).toBeFocused();

  await dragByMouse(
    page,
    page.getByRole("button", { name: "Mover Definir contrato MissionCompleted" }),
    page.locator('section[data-status="done"]').getByText("Baseline de lint y build"),
  );
  await expect(page.locator('section[data-status="done"]')).toContainText("Definir contrato MissionCompleted");

  await dragByMouse(
    page,
    page.getByRole("button", { name: "Mover Revisar foco despues de drop" }),
    page.locator('section[data-status="review"]').getByText("Pulir announcements del board"),
  );
  await expect(page.locator('section[data-status="review"] strong').first()).toContainText("Pulir announcements del board");

  const keyboardHandle = page.getByRole("button", { name: "Mover Documentar validaciones de mission" });
  await keyboardHandle.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(page.locator('section[data-status="inProgress"]')).toContainText("Documentar validaciones de mission");
  await expect(page.getByText("Card actualizada").last()).toBeVisible();

  await page.getByRole("button", { name: "Zero Cards Lab" }).click();
  await expect(page.getByText("No hay cards en Zero Cards Lab")).toBeVisible();
  await page.locator("#scrum-board").getByRole("button", { name: "Crear primera card" }).click();
  const dialog = page.getByRole("dialog", { name: "Nueva Scrum card" });
  await dialog.getByLabel(/Titulo/).fill("Card creada en proyecto vacio");
  await dialog.getByLabel(/Owner/).fill("QA");
  await page.getByRole("button", { name: "Guardar card" }).click();
  await expect(page.locator('section[data-status="backlog"]')).toContainText("Card creada en proyecto vacio");

  await page.getByRole("button", { name: "Mission Automation" }).click();
  await expect(page.locator('section[data-status="backlog"]')).not.toContainText("Card creada en proyecto vacio");
});

test("supports touch drag on mobile board", async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();

  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("http://127.0.0.1:3200/design-system#scrum-board");
  await page.locator("#scrum-board").waitFor();

  await dragByTouch(
    page,
    page.getByRole("button", { name: "Mover Normalizar tokens de motion" }),
    page.locator('section[data-status="todo"]').getByText("Ajustar reduced motion de shell"),
  );
  await expect(page.locator('section[data-status="todo"]')).toContainText("Normalizar tokens de motion");

  await context.close();
});

async function dragByMouse(page: import("@playwright/test").Page, handle: import("@playwright/test").Locator, target: import("@playwright/test").Locator) {
  const handleBox = await handle.boundingBox();
  const targetBox = await target.boundingBox();

  if (!handleBox || !targetBox) {
    throw new Error("No fue posible resolver el origen o el destino del drag.");
  }

  await dispatchPointerDrag(handle, {
    clientX: targetBox.x + targetBox.width / 2,
    clientY: targetBox.y + targetBox.height / 2,
    pointerType: "mouse",
  });
}

async function dragByTouch(page: import("@playwright/test").Page, handle: import("@playwright/test").Locator, target: import("@playwright/test").Locator) {
  const handleBox = await handle.boundingBox();
  const targetBox = await target.boundingBox();

  if (!handleBox || !targetBox) {
    throw new Error("No fue posible resolver el origen o el destino touch.");
  }

  await dispatchPointerDrag(handle, {
    clientX: targetBox.x + targetBox.width / 2,
    clientY: targetBox.y + targetBox.height / 2,
    pointerType: "touch",
  });
}

async function dispatchPointerDrag(handle: import("@playwright/test").Locator, destination: { clientX: number; clientY: number; pointerType: "mouse" | "touch" }) {
  await handle.evaluate(
    async (element, payload) => {
      const target = element as HTMLElement;
      const rect = target.getBoundingClientRect();
      const pointerId = 1;
      const startX = rect.left + rect.width / 2;
      const startY = rect.top + rect.height / 2;

      target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, buttons: 1, cancelable: true, clientX: startX, clientY: startY, isPrimary: true, pointerId, pointerType: payload.pointerType }));

      for (let step = 1; step <= 12; step += 1) {
        const clientX = startX + ((payload.clientX - startX) * step) / 12;
        const clientY = startY + ((payload.clientY - startY) * step) / 12;
        document.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, buttons: 1, cancelable: true, clientX, clientY, isPrimary: true, pointerId, pointerType: payload.pointerType }));
        await new Promise((resolve) => window.setTimeout(resolve, 16));
      }

      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, button: 0, cancelable: true, clientX: payload.clientX, clientY: payload.clientY, isPrimary: true, pointerId, pointerType: payload.pointerType }));
    },
    destination,
  );
}
