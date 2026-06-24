import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { SessionBootstrap } from "@/modules/session/SessionBootstrap";
import { QueryProvider } from "@/lib/react-query/query-provider";
import { resetSessionStore, sessionStore } from "@/stores/session.store";

const refreshAccessToken = vi.fn();

vi.mock("@/services/api/api-client", () => ({
  refreshAccessToken: () => refreshAccessToken(),
}));

describe("SessionBootstrap", () => {
  beforeEach(() => {
    resetSessionStore();
    refreshAccessToken.mockReset();
  });

  afterEach(() => {
    resetSessionStore();
  });

  test("marks the session as authenticated when refresh succeeds", async () => {
    refreshAccessToken.mockResolvedValue({ accessToken: "fresh-token" });

    await act(async () => {
      render(
        <QueryProvider>
          <SessionBootstrap>
            <div>child</div>
          </SessionBootstrap>
        </QueryProvider>,
      );
    });

    await waitFor(() => {
      expect(sessionStore.getState().status).toBe("authenticated");
    });
    expect(sessionStore.getState().accessToken).toBe("fresh-token");
  });

  test("does not overwrite an already authenticated session when refresh fails late", async () => {
    let rejectRefresh: ((reason?: unknown) => void) | null = null;
    refreshAccessToken.mockReturnValue(
      new Promise((_, reject) => {
        rejectRefresh = reject;
      }),
    );

    await act(async () => {
      render(
        <QueryProvider>
          <SessionBootstrap>
            <div>child</div>
          </SessionBootstrap>
        </QueryProvider>,
      );
    });

    await act(async () => {
      sessionStore.getState().setAuthenticated("token-from-login");
      rejectRefresh?.(new Error("late failure"));
    });

    await waitFor(() => {
      expect(sessionStore.getState().status).toBe("authenticated");
    });
    expect(sessionStore.getState().accessToken).toBe("token-from-login");
  });
});
