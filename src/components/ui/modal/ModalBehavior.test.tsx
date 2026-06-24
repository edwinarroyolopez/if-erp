import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { ConfirmModal, FormModal } from "@/components/ui/modal";

describe("modal overlay safety", () => {
  it("does not close ConfirmModal on overlay click by default", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <ConfirmModal
        confirmLabel="Confirmar"
        description="Confirma una accion importante."
        onConfirm={vi.fn()}
        onOpenChange={onOpenChange}
        open
        title="Confirmation modal"
      />,
    );

    const overlay = screen.getByRole("dialog").previousElementSibling as HTMLElement | null;
    expect(overlay).not.toBeNull();

    if (!overlay) {
      return;
    }

    await user.click(overlay);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("does not close FormModal on overlay click by default", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <FormModal
        footer={<Button variant="primary">Guardar</Button>}
        onOpenChange={onOpenChange}
        open
        title="Form modal"
      >
        <p>Contenido del formulario</p>
      </FormModal>,
    );

    const overlay = screen.getByRole("dialog").previousElementSibling as HTMLElement | null;
    expect(overlay).not.toBeNull();

    if (!overlay) {
      return;
    }

    await user.click(overlay);

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
