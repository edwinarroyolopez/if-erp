import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { projectKeys } from "@/lib/react-query/query-keys";
import { ApiError } from "@/services/api/api-error";
import { ProjectIntegrationsPage } from "./ProjectIntegrationsPage";

const mutateConnect = vi.fn();
const mutateSync = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/modules/auth/auth.hooks", () => ({
  useAuthCapabilities: () => ({
    data: {
      activeOrganizationId: "org-1",
      readOnly: false,
      moduleCapabilities: [
        "projects.integration.read",
        "projects.integration.manage",
      ],
    },
    isPending: false,
  }),
}));

vi.mock("../projects.hooks", () => ({
  useProject: () => ({
    data: {
      id: "project-1",
      key: "ATLAS-001",
      name: "Proyecto Atlas",
    },
    isPending: false,
    isError: false,
  }),
}));

vi.mock("./project-integrations.hooks", () => ({
  useProjectConnectorMirrors: () => ({
    data: { items: [connectedMirror, blockedMirror] },
    isPending: false,
    isError: false,
  }),
  useProjectConnectorMirror: () => ({
    data: connectedMirror,
    isPending: false,
  }),
  useConnectProjectConnector: () => ({
    isPending: false,
    mutate: mutateConnect,
  }),
  useSyncProjectConnector: () => ({
    isPending: false,
    mutate: mutateSync,
  }),
}));

describe("ProjectIntegrationsPage", () => {
  beforeEach(() => {
    mutateConnect.mockReset();
    mutateSync.mockReset();
  });

  test("does not include apiKey in project integration query keys", () => {
    const serialized = JSON.stringify(
      projectKeys.integrations.connectors.list("project-1"),
    );

    expect(serialized).not.toContain("apiKey");
    expect(serialized).not.toContain("ifc_live_test_redacted");
  });

  test("clears and hides the API key after connect success", async () => {
    mutateConnect.mockImplementation((_input: unknown, options: MutationOptions) => {
      options.onSuccess(connectedMirror);
    });
    const user = userEvent.setup();

    render(<ProjectIntegrationsPage projectId="project-1" />);

    await user.clear(screen.getByLabelText(/Host/));
    await user.type(screen.getByLabelText(/Host/), "https://connectors.internal");
    await user.type(screen.getByLabelText(/API key/), "ifc_live_test_redacted");
    await user.click(screen.getByRole("button", { name: "Conectar" }));

    expect(mutateConnect).toHaveBeenCalledWith(
      expect.objectContaining({ apiKey: "ifc_live_test_redacted" }),
      expect.any(Object),
    );
    await waitFor(() =>
      expect(screen.getByLabelText(/API key/)).toHaveValue(""),
    );
    expect(screen.queryByText("ifc_live_test_redacted")).not.toBeInTheDocument();
  });

  test("shows redacted mirror data, blocked reason and no runtime response JSON", () => {
    render(<ProjectIntegrationsPage projectId="project-1" />);

    expect(screen.getAllByText(/ifc_live_abc/)[0]).toBeVisible();
    expect(screen.getByText(/blockedReason: Remote quota exceeded/)).toBeVisible();
    expect(screen.queryByText("ifc_live_full_secret_value")).not.toBeInTheDocument();
    expect(screen.queryByText("responseJson")).not.toBeInTheDocument();
  });

  test("shows requestId from backend errors", async () => {
    mutateConnect.mockImplementation((_input: unknown, options: MutationOptions) => {
      options.onError(new ApiError({
        statusCode: 400,
        reasonCode: "PROJECT_CONNECTOR_PROJECT_KEY_MISMATCH",
        message: "Project key mismatch",
        requestId: "req-integrations-mismatch",
      }));
    });
    const user = userEvent.setup();

    render(<ProjectIntegrationsPage projectId="project-1" />);

    await user.clear(screen.getByLabelText(/Host/));
    await user.type(screen.getByLabelText(/Host/), "https://connectors.internal");
    await user.type(screen.getByLabelText(/API key/), "ifc_live_test_redacted");
    await user.click(screen.getByRole("button", { name: "Conectar" }));

    expect(screen.getByText(/requestId: req-integrations-mismatch/)).toBeVisible();
  });
});

type MutationOptions = {
  onSuccess: (mirror: typeof connectedMirror) => void;
  onError: (error: unknown) => void;
};

const connectedMirror = {
  id: "mirror-1",
  organizationId: "org-1",
  projectId: "project-1",
  remoteConnectionId: "remote-connection-1",
  remoteConnectorId: "remote-connector-1",
  connectorKey: "jira",
  connectorName: "Jira",
  projectKey: "ATLAS-001",
  host: "https://connectors.internal",
  apiKeyPrefix: "ifc_live_abc...",
  status: "CONNECTED",
  connectedAt: "2026-06-25T10:00:00.000Z",
  lastSyncedAt: "2026-06-25T10:05:00.000Z",
  endpoints: [
    {
      id: "endpoint-1",
      key: "issues.list",
      name: "List issues",
      method: "GET",
      path: "/issues",
      status: "ACTIVE",
    },
  ],
  createdByUserId: "user-1",
} as const;

const blockedMirror = {
  ...connectedMirror,
  id: "mirror-2",
  remoteConnectionId: "remote-connection-2",
  connectorName: "Blocked Jira",
  status: "BLOCKED",
  blockedAt: "2026-06-25T11:00:00.000Z",
  blockedReason: "Remote quota exceeded",
} as const;
