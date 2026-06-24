import { describe, expect, test, vi } from "vitest";
import { resetRefreshCoordinator, runRefreshSingleFlight } from "@/services/api/refresh-coordinator";

describe("runRefreshSingleFlight", () => {
  test("shares one refresh promise across concurrent callers", async () => {
    resetRefreshCoordinator();
    const executor = vi.fn(async () => ({ accessToken: "fresh-token" }));

    const [first, second] = await Promise.all([
      runRefreshSingleFlight(executor),
      runRefreshSingleFlight(executor),
    ]);

    expect(first.accessToken).toBe("fresh-token");
    expect(second.accessToken).toBe("fresh-token");
    expect(executor).toHaveBeenCalledTimes(1);
  });

  test("clears the shared promise after completion", async () => {
    resetRefreshCoordinator();
    const executor = vi
      .fn<() => Promise<{ accessToken: string }>>()
      .mockResolvedValueOnce({ accessToken: "first-token" })
      .mockResolvedValueOnce({ accessToken: "second-token" });

    const first = await runRefreshSingleFlight(executor);
    const second = await runRefreshSingleFlight(executor);

    expect(first.accessToken).toBe("first-token");
    expect(second.accessToken).toBe("second-token");
    expect(executor).toHaveBeenCalledTimes(2);
  });
});
