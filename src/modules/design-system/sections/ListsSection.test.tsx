import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListsSection } from "@/modules/design-system/sections/ListsSection";

describe("ListsSection", () => {
  it("updates the selected operational row with keyboard navigation", async () => {
    const user = userEvent.setup();

    render(<ListsSection />);

    const listbox = screen.getByRole("listbox");
    listbox.focus();
    await user.keyboard("[ArrowDown]");

    expect(screen.getByRole("option", { name: "Olara Delivery" })).toHaveAttribute("data-selected", "true");
    expect(screen.getByRole("option", { name: "Olara Delivery" })).toHaveAttribute("aria-selected", "true");
  });
});
