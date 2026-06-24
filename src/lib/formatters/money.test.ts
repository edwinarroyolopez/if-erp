import { describe, expect, test } from "vitest";
import { formatMinorUnits } from "@/lib/formatters/money";

describe("formatMinorUnits", () => {
  test("formats cents without using floats in the call site", () => {
    expect(formatMinorUnits(123456, "USD")).toContain("1234,56");
  });
});
