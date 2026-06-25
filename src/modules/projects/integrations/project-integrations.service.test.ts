import { beforeEach, describe, expect, test, vi } from "vitest";
import { resetSessionStore, sessionStore } from "@/stores/session.store";
import {
  connectProjectConnector,
  fetchProjectConnectorMirror,
  fetchProjectConnectorMirrors,
  syncProjectConnector,
} from "./project-integrations.service";

const mirrorPayload = {
  id: "mirror-1",
  organizationId: "org-1",
  projectId: "project-1",
  remoteConnectionId: "remote-connection-1",
  projectKey: "ATLAS-001",
  host: "https://connectors.internal",
  apiKeyPrefix: "ifc_live_abc...",
  status: "CONNECTED",
  endpoints: [],
  createdByUserId: "user-1",
};

describe("project integrations service", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://127.0.0.1:7000";
    resetSessionStore();
    sessionStore.getState().setAuthenticated("access-token");
  });

  test("uses project-scoped backend-main connector routes", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ items: [mirrorPayload] }))
      .mockResolvedValueOnce(jsonResponse(mirrorPayload))
      .mockResolvedValueOnce(jsonResponse(mirrorPayload));
    vi.stubGlobal("fetch", fetchMock);

    await fetchProjectConnectorMirrors("project-1");
    await fetchProjectConnectorMirror("project-1", "mirror-1");
    await syncProjectConnector("project-1", "mirror-1");

    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /\/api\/v1\/projects\/project-1\/integrations\/connectors$/,
    );
    expect(String(fetchMock.mock.calls[1][0])).toMatch(
      /\/api\/v1\/projects\/project-1\/integrations\/connectors\/mirror-1$/,
    );
    expect(String(fetchMock.mock.calls[2][0])).toMatch(
      /\/api\/v1\/projects\/project-1\/integrations\/connectors\/mirror-1\/sync$/,
    );
  });

  test("connect sends apiKey only in JSON body, never in query string", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse(mirrorPayload));
    vi.stubGlobal("fetch", fetchMock);

    await connectProjectConnector("project-1", {
      projectKey: "ATLAS-001",
      host: "https://connectors.internal",
      apiKey: "ifc_live_test_redacted",
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(
      /\/api\/v1\/projects\/project-1\/integrations\/connectors\/connect$/,
    );
    expect(String(url)).not.toContain("ifc_live_test_redacted");
    expect(init?.body).toContain("ifc_live_test_redacted");
  });
});

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
