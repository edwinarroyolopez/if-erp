import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ThemeSwitch } from "@/components/ui/theme-switch";

describe("ThemeSwitch", () => {
  it("exposes accessible names for both theme actions", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<ThemeSwitch onChange={onChange} theme="light" />);

    await user.click(screen.getByRole("button", { name: "Activar tema oscuro" }));

    expect(screen.getByRole("button", { name: "Activar tema claro" })).toHaveAttribute("aria-pressed", "true");
    expect(onChange).toHaveBeenCalledWith("dark");
  });
});
