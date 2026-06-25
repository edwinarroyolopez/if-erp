import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, type Locator, test } from "@playwright/test";
import { installRoadmapFetchMock } from "../helpers/install-roadmap-fetch-mock";

const artifactDir = path.resolve(
  __dirname,
  "../../../ai/artifacts/project-os-ai-assisted/visual",
);

test.beforeEach(() => {
  mkdirSync(artifactDir, { recursive: true });
});

test("capture roadmap empty state desktop dark", async ({ page }) => {
  await installRoadmapFetchMock(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects/project-1/roadmap");
  await expect(page.getByText("Roadmap vacio")).toBeVisible();
  await page.screenshot({
    path: path.join(artifactDir, "roadmap-empty-desktop-dark.png"),
    fullPage: true,
  });
});

test("capture roadmap active responsive states and density", async ({
  page,
}) => {
  await installRoadmapFetchMock(page, { activeMilestones: 14 });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects/project-1/roadmap");
  await expect(page.getByText("Roadmap activo · v1")).toBeVisible();
  await expect(page.getByTestId("roadmap-station")).toHaveCount(14);
  await expectNoOverlap(page.getByTestId("roadmap-station"));
  await page.screenshot({
    path: path.join(artifactDir, "roadmap-active-desktop-dark.png"),
    fullPage: true,
  });

  await page.setViewportSize({ width: 820, height: 1180 });
  await expectNoOverlap(page.getByTestId("roadmap-station"));
  await page.screenshot({
    path: path.join(artifactDir, "roadmap-active-tablet.png"),
    fullPage: true,
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoOverlap(page.getByTestId("roadmap-station"));
  await page.screenshot({
    path: path.join(artifactDir, "roadmap-active-mobile.png"),
    fullPage: true,
  });

  await page.setViewportSize({ width: 1440, height: 1200 });
  await expectNoOverlap(page.getByTestId("roadmap-station"));
  await page.screenshot({
    path: path.join(artifactDir, "roadmap-active-14-milestones.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: "Denso" }).click();
  await expect(page.getByRole("button", { name: "Denso" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expectNoOverlap(page.getByTestId("roadmap-station"));
  await page.screenshot({
    path: path.join(artifactDir, "roadmap-density-toggle.png"),
    fullPage: true,
  });
});

test("roadmap no-overlap for one and six milestones", async ({ browser }) => {
  for (const milestoneCount of [1, 6]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await installRoadmapFetchMock(page, { activeMilestones: milestoneCount });
    await page.goto("/projects/project-1/roadmap");
    await expect(page.getByTestId("roadmap-station")).toHaveCount(
      milestoneCount,
    );
    await expectNoOverlap(page.getByTestId("roadmap-station"));
    await page.close();
  }
});

async function expectNoOverlap(locator: Locator) {
  const boxes = await locator.evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      };
    }),
  );

  for (let leftIndex = 0; leftIndex < boxes.length; leftIndex += 1) {
    for (
      let rightIndex = leftIndex + 1;
      rightIndex < boxes.length;
      rightIndex += 1
    ) {
      const left = boxes[leftIndex];
      const right = boxes[rightIndex];
      const overlaps =
        left.left < right.right - 1 &&
        left.right > right.left + 1 &&
        left.top < right.bottom - 1 &&
        left.bottom > right.top + 1;
      expect(
        overlaps,
        `roadmap station ${leftIndex} overlaps ${rightIndex}`,
      ).toBe(false);
    }
  }
}
