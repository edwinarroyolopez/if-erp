import { describe, expect, test } from "vitest";
import { createRequestId } from "@/services/api/request-id";

describe("createRequestId", () => {
  test("creates a unique request id", () => {
    const first = createRequestId();
    const second = createRequestId();

    expect(first).toBeTruthy();
    expect(second).toBeTruthy();
    expect(first).not.toBe(second);
  });
});
