import { describe, expect, test } from "vitest";
import { resolveSafeNextPath } from "@/modules/session/safe-next";

describe("resolveSafeNextPath", () => {
  test("keeps internal paths", () => {
    expect(resolveSafeNextPath("/missions/123")).toBe("/missions/123");
  });

  test("rejects external or malformed targets", () => {
    expect(resolveSafeNextPath(null)).toBe("/dashboard");
    expect(resolveSafeNextPath("https://example.com")).toBe("/dashboard");
    expect(resolveSafeNextPath("//evil.test")).toBe("/dashboard");
  });
});
