import { describe, expect, test } from "vitest";
import { ApiError } from "@/services/api/api-error";
import { createAppQueryClient, shouldRetryQuery } from "@/lib/react-query/query-client";

describe("query client", () => {
  test("uses the expected defaults", () => {
    const queryClient = createAppQueryClient();
    const defaults = queryClient.getDefaultOptions();

    expect(defaults.queries?.staleTime).toBe(30_000);
    expect(defaults.queries?.refetchOnWindowFocus).toBe(false);
    expect(defaults.queries?.refetchOnReconnect).toBe(false);
    expect(defaults.mutations?.retry).toBe(false);
  });

  test("does not retry non-retryable api errors", () => {
    const unauthorized = new ApiError({
      statusCode: 401,
      reasonCode: "AUTH_SESSION_EXPIRED",
      message: "expired",
    });
    const serverError = new ApiError({
      statusCode: 500,
      reasonCode: "INTERNAL_ERROR",
      message: "boom",
    });

    expect(shouldRetryQuery(0, unauthorized)).toBe(false);
    expect(shouldRetryQuery(0, serverError)).toBe(true);
    expect(shouldRetryQuery(2, serverError)).toBe(false);
  });
});
