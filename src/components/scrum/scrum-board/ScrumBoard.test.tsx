import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScrumBoard } from "@/components/scrum/scrum-board";
import type { ScrumBoardColumn } from "@/components/scrum/types";

const columns: ScrumBoardColumn[] = [
  {
    status: "backlog",
    title: "Backlog",
    description: "Ideas priorizadas.",
    cards: [
      {
        id: "card-1",
        projectId: "p1",
        title: "Definir feedback",
        description: "Demo",
        status: "backlog",
        order: 0,
        priority: "high",
        owner: "Ana",
        estimate: 3,
        createdAt: "2026-06-23T08:00:00.000Z",
      },
    ],
  },
  {
    status: "todo",
    title: "Todo",
    description: "Trabajo comprometido.",
    cards: [],
  },
  {
    status: "inProgress",
    title: "In Progress",
    description: "Ejecucion activa.",
    cards: [],
  },
  {
    status: "review",
    title: "Review",
    description: "Validacion final.",
    cards: [],
  },
  {
    status: "done",
    title: "Done",
    description: "Cerrado.",
    cards: [],
  },
];

describe("ScrumBoard", () => {
  it("moves a card with keyboard drag", async () => {
    const user = userEvent.setup();
    const onMoveCard = vi.fn().mockReturnValue({
      ok: true,
      title: "Card actualizada",
      text: "Definir feedback fue movida dentro del board actual.",
      tone: "success",
    });
    const onAction = vi.fn();

    render(<ScrumBoard columns={columns} onAction={onAction} onMoveCard={onMoveCard} />);

    const handle = screen.getByRole("button", { name: "Mover Definir feedback" });
    handle.focus();
    await user.keyboard("[Space]");
    await user.keyboard("[ArrowRight]");
    await user.keyboard("[Space]");

    expect(onMoveCard).toHaveBeenCalledWith("card-1", "todo", 0);
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ tone: "success" }));
  });

  it("cancels a keyboard drag with Escape", async () => {
    const user = userEvent.setup();
    const onMoveCard = vi.fn();
    const onAction = vi.fn();

    render(<ScrumBoard columns={columns} onAction={onAction} onMoveCard={onMoveCard} />);

    const handle = screen.getByRole("button", { name: "Mover Definir feedback" });
    handle.focus();
    await user.keyboard("[Space]");
    await user.keyboard("[Escape]");

    expect(onMoveCard).not.toHaveBeenCalled();
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ title: "Movimiento cancelado", tone: "info" }));
  });
});
