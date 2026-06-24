import { afterEach, describe, expect, test } from "vitest";
import { resetSessionStore, sessionStore } from "@/stores/session.store";

describe("sessionStore", () => {
  afterEach(() => {
    resetSessionStore();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  test("does not persist the access token", () => {
    sessionStore.getState().setAuthenticated("token-123");

    expect(sessionStore.getState().accessToken).toBe("token-123");
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});
