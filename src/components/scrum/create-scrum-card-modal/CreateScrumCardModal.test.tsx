import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CreateScrumCardModal } from "@/components/scrum/create-scrum-card-modal";

const project = {
  id: "mission-automation",
  name: "Mission Automation",
  client: "Inflight Ops",
  phase: "Pilot release",
};

describe("CreateScrumCardModal", () => {
  it("shows accessible validation messages before creating a card", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    const onValidationError = vi.fn();

    render(
      <CreateScrumCardModal
        onCreate={onCreate}
        onOpenChange={vi.fn()}
        onValidationError={onValidationError}
        open
        project={project}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Guardar card" }));

    expect(onCreate).not.toHaveBeenCalled();
    expect(onValidationError).toHaveBeenCalledWith("Revisa los campos requeridos antes de crear la card.");
    expect(screen.getByText("El titulo es obligatorio.")).toBeVisible();
    expect(screen.getByLabelText(/Titulo/)).toHaveAttribute("aria-invalid", "true");
  });
});
