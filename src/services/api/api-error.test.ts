import { describe, expect, test } from "vitest";
import { ApiError, toApiError } from "@/services/api/api-error";

describe("toApiError", () => {
  test("parses a valid backend payload", () => {
    const error = toApiError(401, {
      statusCode: 401,
      reasonCode: "AUTH_INVALID_CREDENTIALS",
      message: "Invalid credentials",
      requestId: "req-1",
    });

    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(401);
    expect(error.reasonCode).toBe("AUTH_INVALID_CREDENTIALS");
    expect(error.requestId).toBe("req-1");
  });

  test("falls back to a safe payload when the response is malformed", () => {
    const error = toApiError(500, { unexpected: true }, "req-2");

    expect(error.statusCode).toBe(500);
    expect(error.reasonCode).toBe("INTERNAL_ERROR");
    expect(error.requestId).toBe("req-2");
  });
});
