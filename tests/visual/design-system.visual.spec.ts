import path from "node:path";
import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const artifactDir = path.resolve(__dirname, "../../../ai/artifacts/inflight-alive-interface/visual");

test.beforeEach(async ({ page }) => {
  mkdirSync(artifactDir, { recursive: true });
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/design-system");
});

test("captures alive interface evidence across breakpoints and states", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design-system#inputs");
  await page.screenshot({ path: path.join(artifactDir, "light-390-inputs.png"), fullPage: true });

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.locator('[aria-label="Cambiar tema"] button').nth(1).click();
  await page.goto("/design-system#lists");
  await page.screenshot({ path: path.join(artifactDir, "dark-768-lists.png"), fullPage: true });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.goto("/design-system#reduced-motion");
  await page.screenshot({ path: path.join(artifactDir, "reduced-motion-1440.png"), fullPage: true });

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/design-system#scrum-board");

  const handle = page.getByRole("button", { name: "Mover Definir contrato MissionCompleted" });
  const doneColumn = page.locator('section[data-status="done"]');
  const doneTarget = doneColumn.getByText("Baseline de lint y build");
  const handleBox = await handle.boundingBox();
  const targetBox = await doneTarget.boundingBox();

  expect(handleBox).not.toBeNull();
  expect(targetBox).not.toBeNull();

  if (!handleBox || !targetBox) {
    throw new Error("No fue posible preparar la captura de drag.");
  }

  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 120, { steps: 18 });
  await page.screenshot({ path: path.join(artifactDir, "dragging-1440-card.png"), fullPage: true });
  await page.screenshot({ path: path.join(artifactDir, "dragging-1440-column-target.png"), fullPage: true });
  await page.mouse.up();

  await handle.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(doneColumn).toContainText("Definir contrato MissionCompleted");
  await page.screenshot({ path: path.join(artifactDir, "after-drop-1440-scrum.png"), fullPage: true });

  await page.getByRole("button", { name: "Zero Cards Lab" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(artifactDir, "empty-state-390.png"), fullPage: true });
});
