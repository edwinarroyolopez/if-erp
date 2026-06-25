import { apiRequest } from "@/services/api/api-client";
import {
  connectProjectConnectorResponseSchema,
  projectConnectorMirrorDetailResponseSchema,
  projectConnectorMirrorListResponseSchema,
  syncProjectConnectorResponseSchema,
  type ConnectProjectConnectorInput,
  type ProjectConnectorMirror,
  type ProjectConnectorMirrorListResponse,
} from "@/services/api/api-contracts";

const connectorsPath = (projectId: string) =>
  `/projects/${projectId}/integrations/connectors`;

export function fetchProjectConnectorMirrors(projectId: string) {
  return apiRequest<ProjectConnectorMirrorListResponse>({
    path: connectorsPath(projectId),
    schema: projectConnectorMirrorListResponseSchema,
  });
}

export function fetchProjectConnectorMirror(
  projectId: string,
  mirrorId: string,
) {
  return apiRequest<ProjectConnectorMirror>({
    path: `${connectorsPath(projectId)}/${mirrorId}`,
    schema: projectConnectorMirrorDetailResponseSchema,
  });
}

export function connectProjectConnector(
  projectId: string,
  input: ConnectProjectConnectorInput,
) {
  return apiRequest<ProjectConnectorMirror>({
    path: `${connectorsPath(projectId)}/connect`,
    method: "POST",
    body: input,
    schema: connectProjectConnectorResponseSchema,
  });
}

export function syncProjectConnector(projectId: string, mirrorId: string) {
  return apiRequest<ProjectConnectorMirror>({
    path: `${connectorsPath(projectId)}/${mirrorId}/sync`,
    method: "POST",
    schema: syncProjectConnectorResponseSchema,
  });
}
