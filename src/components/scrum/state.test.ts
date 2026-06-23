import { describe, expect, it } from "vitest";
import { createScrumCardRecord, moveScrumCard } from "@/components/scrum/state";
import type { ScrumCardRecord } from "@/components/scrum/types";

function card(overrides: Partial<ScrumCardRecord> & Pick<ScrumCardRecord, "id" | "projectId" | "status" | "order" | "title" | "priority" | "createdAt">): ScrumCardRecord {
  return {
    description: undefined,
    estimate: undefined,
    owner: undefined,
    ...overrides,
  };
}

describe("scrum state helpers", () => {
  it("reorders a card within the same column", () => {
    const cards = [
      card({ id: "a", projectId: "p1", status: "todo", order: 0, title: "A", priority: "medium", createdAt: "2026-06-23T08:00:00.000Z" }),
      card({ id: "b", projectId: "p1", status: "todo", order: 1, title: "B", priority: "medium", createdAt: "2026-06-23T08:01:00.000Z" }),
      card({ id: "c", projectId: "p1", status: "todo", order: 2, title: "C", priority: "medium", createdAt: "2026-06-23T08:02:00.000Z" }),
    ];

    const result = moveScrumCard({ cards, cardId: "a", projectId: "p1", toIndex: 2, toStatus: "todo" });

    expect(result?.cards.filter((item) => item.projectId === "p1" && item.status === "todo").map((item) => item.id)).toEqual(["b", "c", "a"]);
  });

  it("moves a card between columns without mixing projects", () => {
    const cards = [
      card({ id: "a", projectId: "p1", status: "todo", order: 0, title: "A", priority: "medium", createdAt: "2026-06-23T08:00:00.000Z" }),
      card({ id: "z", projectId: "p2", status: "review", order: 0, title: "Z", priority: "high", createdAt: "2026-06-23T08:01:00.000Z" }),
    ];

    const result = moveScrumCard({ cards, cardId: "a", projectId: "p1", toIndex: 0, toStatus: "review" });

    expect(result?.card.status).toBe("review");
    expect(result?.cards.find((item) => item.id === "z")?.projectId).toBe("p2");
    expect(result?.cards.find((item) => item.id === "z")?.status).toBe("review");
  });

  it("creates a new card at the top of the target column", () => {
    const cards = [
      card({ id: "a", projectId: "p1", status: "backlog", order: 0, title: "A", priority: "medium", createdAt: "2026-06-23T08:00:00.000Z" }),
      card({ id: "b", projectId: "p1", status: "backlog", order: 1, title: "B", priority: "medium", createdAt: "2026-06-23T08:01:00.000Z" }),
    ];

    const result = createScrumCardRecord({
      cards,
      createdAt: "2026-06-23T09:00:00.000Z",
      id: "new-card",
      input: {
        title: "Nueva card",
        description: "Demo",
        status: "backlog",
        priority: "high",
        owner: "Ana",
        estimate: 3,
      },
      projectId: "p1",
    });

    expect(result.cards.filter((item) => item.projectId === "p1" && item.status === "backlog").map((item) => item.id)).toEqual(["new-card", "a", "b"]);
  });
});
