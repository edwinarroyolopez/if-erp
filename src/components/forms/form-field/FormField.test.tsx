import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField } from "@/components/forms/form-field";
import { TextInput } from "@/components/forms/text-input";

describe("FormField", () => {
  it("associates the label, hint and error with the control", () => {
    render(
      <FormField description="Nombre visible para backlog y feedback." error="El titulo es obligatorio." label="Titulo" required>
        <TextInput placeholder="Ej. Refinar drag overlay" />
      </FormField>,
    );

    const input = screen.getByLabelText(/Titulo/);
    const description = screen.getByText("Nombre visible para backlog y feedback.");
    const error = screen.getByText("El titulo es obligatorio.");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toContain(description.id);
    expect(input.getAttribute("aria-describedby")).toContain(error.id);
    expect(screen.getByText("Requerido")).toBeVisible();
  });
});
