import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";
import { resetQueryClientForTests, getQueryClient } from "@/lib/react-query/query-client";
import { apiRequest, configureApiClient } from "@/services/api/api-client";
import { resetRefreshCoordinator } from "@/services/api/refresh-coordinator";
import { resetSessionStore, sessionStore } from "@/stores/session.store";

const responseSchema = z.object({ ok: z.string() });
const refreshResponseBody = {
  user: {
    id: "user-1",
    email: "ops@inflightos.test",
    displayName: "Ops User",
    status: "ACTIVE",
    sessionVersion: 1,
    authorizationVersion: 1,
  },
  accessToken: "fresh-token",
  sessionId: "session-1",
};

describe("apiRequest", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://127.0.0.1:3101";
    resetSessionStore();
    resetRefreshCoordinator();
    resetQueryClientForTests();
    configureApiClient({ onSessionInvalid: vi.fn() });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("retries concurrent 401 responses with a single refresh", async () => {
    sessionStore.getState().setAuthenticated("stale-token");

    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            statusCode: 401,
            reasonCode: "AUTH_SESSION_EXPIRED",
            message: "expired",
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            statusCode: 401,
            reasonCode: "AUTH_SESSION_EXPIRED",
            message: "expired",
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(refreshResponseBody), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: "clients" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: "projects" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    vi.stubGlobal("fetch", fetchMock);

    const [clients, projects] = await Promise.all([
      apiRequest({ path: "/clients", schema: responseSchema }),
      apiRequest({ path: "/projects", schema: responseSchema }),
    ]);

    expect(clients.ok).toBe("clients");
    expect(projects.ok).toBe("projects");
    expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/api/v1/auth/web/refresh"))).toHaveLength(1);
    expect(sessionStore.getState().accessToken).toBe("fresh-token");
  });

  test("clears session and query cache when refresh becomes invalid", async () => {
    sessionStore.getState().setAuthenticated("stale-token");
    const queryClient = getQueryClient();
    queryClient.setQueryData(["auth", "me"], { id: "cached" });
    const onSessionInvalid = vi.fn();
    configureApiClient({ onSessionInvalid });

    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            statusCode: 401,
            reasonCode: "AUTH_SESSION_EXPIRED",
            message: "expired",
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            statusCode: 401,
            reasonCode: "AUTH_REFRESH_INVALID",
            message: "invalid refresh",
            requestId: "req-refresh",
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(apiRequest({ path: "/clients", schema: responseSchema })).rejects.toMatchObject({
      reasonCode: "AUTH_REFRESH_INVALID",
    });

    expect(sessionStore.getState().status).toBe("anonymous");
    expect(queryClient.getQueryData(["auth", "me"])).toBeUndefined();
    expect(onSessionInvalid).toHaveBeenCalledTimes(1);
  });
});
