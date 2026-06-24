import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SelectionControl } from "./SelectionControl";

describe("SelectionControl", () => {
  it("announces mixed state when indeterminate", () => {
    render(<SelectionControl aria-label="Seleccion parcial" checked={false} indeterminate onChange={() => undefined} />);

    expect(screen.getByLabelText("Seleccion parcial")).toHaveAttribute("aria-checked", "mixed");
  });

  it("prevents toggling when readOnly", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<SelectionControl aria-label="Solo lectura" checked onChange={onChange} readOnly />);

    await user.click(screen.getByLabelText("Solo lectura"));

    expect(onChange).not.toHaveBeenCalled();
  });
});
