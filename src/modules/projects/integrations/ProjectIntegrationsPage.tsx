"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DataPageState } from "@/components/data-page/DataPageState";
import { FormField } from "@/components/forms/form-field";
import { TextInput } from "@/components/forms/text-input";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { useAuthCapabilities } from "@/modules/auth/auth.hooks";
import { isApiError } from "@/services/api/api-error";
import type {
  ConnectProjectConnectorInput,
  ProjectConnectorEndpointMirror,
  ProjectConnectorMirror,
  ProjectConnectorMirrorStatus,
} from "@/services/api/api-contracts";
import { useProject } from "../projects.hooks";
import {
  useConnectProjectConnector,
  useProjectConnectorMirror,
  useProjectConnectorMirrors,
  useSyncProjectConnector,
} from "./project-integrations.hooks";
import styles from "./ProjectIntegrationsPage.module.css";

const statusLabels: Record<ProjectConnectorMirrorStatus, string> = {
  CREATED: "Creado",
  CONNECTED: "Conectado",
  BLOCKED: "Bloqueado",
  REVOKED: "Revocado",
};

export function ProjectIntegrationsPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const capabilitiesQuery = useAuthCapabilities(true);
  const capabilities = capabilitiesQuery.data?.moduleCapabilities ?? [];
  const canRead = capabilities.includes("projects.integration.read");
  const canManage =
    capabilities.includes("projects.integration.manage") &&
    !capabilitiesQuery.data?.readOnly;
  const projectQuery = useProject(projectId, canRead);
  const mirrorsQuery = useProjectConnectorMirrors(projectId, canRead);
  const [selectedMirrorId, setSelectedMirrorId] = useState<string | null>(null);
  const selectedMirrorQuery = useProjectConnectorMirror(
    projectId,
    selectedMirrorId ?? "",
    canRead && Boolean(selectedMirrorId),
  );
  const connectMutation = useConnectProjectConnector(projectId);
  const syncMutation = useSyncProjectConnector(projectId);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const mirrors = mirrorsQuery.data?.items ?? [];
  const selectedMirror = selectedMirrorQuery.data ??
    mirrors.find((mirror) => mirror.id === selectedMirrorId) ??
    mirrors[0] ??
    null;

  if (capabilitiesQuery.isPending) {
    return (
      <DataPageState
        description="Validando permisos para integraciones del proyecto."
        kind="loading"
        title="Conexiones"
      />
    );
  }

  if (!canRead) {
    return (
      <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de integraciones del proyecto." />
    );
  }

  if (projectQuery.isPending || mirrorsQuery.isPending) {
    return (
      <DataPageState
        description="Cargando conexiones mirror desde backend principal."
        kind="loading"
        title="Conexiones"
      />
    );
  }

  if (isForbidden(projectQuery.error) || isForbidden(mirrorsQuery.error)) {
    return (
      <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de integraciones del proyecto." />
    );
  }

  if (projectQuery.isError || mirrorsQuery.isError || !projectQuery.data) {
    return (
      <DataPageState
        description="No pudimos cargar conexiones del proyecto."
        kind="error"
        onRetry={() => {
          void projectQuery.refetch();
          void mirrorsQuery.refetch();
        }}
        title="Conexiones"
      />
    );
  }

  function connect(input: ConnectProjectConnectorInput, onSuccess: () => void) {
    connectMutation.mutate(input, {
      onSuccess: (mirror) => {
        setSelectedMirrorId(mirror.id);
        onSuccess();
        setFeedback({
          tone: "success",
          title: "Conector conectado",
          description:
            "La API key se envio solo a backend-main y no queda visible en la UI.",
        });
      },
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo conectar el conector.")),
    });
  }

  function sync(mirrorId: string) {
    syncMutation.mutate(mirrorId, {
      onSuccess: (mirror) => {
        setSelectedMirrorId(mirror.id);
        setFeedback({
          tone: mirror.status === "REVOKED" ? "warning" : "success",
          title:
            mirror.status === "REVOKED"
              ? "Conector revocado"
              : "Conector sincronizado",
          description:
            mirror.status === "REVOKED"
              ? "El remoto reporto revocacion; no se muestran endpoints runtime."
              : "Mirror actualizado desde backend-main.",
        });
      },
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo sincronizar el conector.")),
    });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p>Project Hub · Integraciones</p>
          <h1>Conexiones · {projectQuery.data.key}</h1>
          <span>
            Mirror project-scoped seguro desde if-backend-main. El browser no
            llama a if-connectors-backend.
          </span>
        </div>
        <Button
          onClick={() => router.push(`/projects/${projectId}`)}
          variant="secondary"
        >
          Volver al proyecto
        </Button>
      </header>

      {feedback ? (
        <InlineFeedback
          description={feedback.description}
          title={feedback.title}
          tone={feedback.tone}
        />
      ) : null}

      <div className={styles.grid}>
        <ConnectForm
          canManage={canManage}
          defaultProjectKey={projectQuery.data.key}
          loading={connectMutation.isPending}
          onConnect={connect}
        />

        <Card>
          <CardHeader
            title="Mirrors del proyecto"
            description="Lista persistida en if-backend-main con secretos redactados."
          />
          <CardBody>
            {mirrors.length === 0 ? (
              <p className={styles.emptyText}>
                Aun no hay conectores vinculados a este proyecto.
              </p>
            ) : (
              <ProjectConnectorMirrorList
                mirrors={mirrors}
                onSelect={setSelectedMirrorId}
                selectedMirrorId={selectedMirror?.id}
              />
            )}
          </CardBody>
        </Card>
      </div>

      {selectedMirror ? (
        <ProjectConnectorMirrorDetail
          canManage={canManage}
          loading={Boolean(selectedMirrorId) && selectedMirrorQuery.isPending}
          mirror={selectedMirror}
          onSync={sync}
          syncing={syncMutation.isPending}
        />
      ) : null}
    </div>
  );
}

function ConnectForm({
  canManage,
  defaultProjectKey,
  loading,
  onConnect,
}: {
  canManage: boolean;
  defaultProjectKey: string;
  loading: boolean;
  onConnect: (input: ConnectProjectConnectorInput, onSuccess: () => void) => void;
}) {
  const [projectKey, setProjectKey] = useState(defaultProjectKey);
  const [host, setHost] = useState("");
  const [apiKey, setApiKey] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onConnect({ projectKey, host, apiKey }, () => {
      setApiKey("");
    });
  }

  return (
    <Card>
      <CardHeader
        title="Conectar conector"
        description="Pega la API key una sola vez; no se guarda en cache ni se muestra tras submit."
      />
      <CardBody>
        <form className={styles.formGrid} onSubmit={submit}>
          <FormField
            description="Debe coincidir con el Project.key del backend."
            label="Project key"
            required
          >
            <TextInput
              autoComplete="off"
              disabled={!canManage || loading}
              onChange={(event) => setProjectKey(event.target.value)}
              value={projectKey}
            />
          </FormField>
          <FormField
            description="Host remoto registrado por if-connectors."
            label="Host"
            required
          >
            <TextInput
              autoComplete="off"
              disabled={!canManage || loading}
              onChange={(event) => setHost(event.target.value)}
              placeholder="https://connectors.internal"
              value={host}
            />
          </FormField>
          <FormField
            description="Se envia solo a if-backend-main. Nunca se revela luego."
            label="API key"
            required
          >
            <TextInput
              autoComplete="new-password"
              disabled={!canManage || loading}
              onChange={(event) => setApiKey(event.target.value)}
              type="password"
              value={apiKey}
            />
          </FormField>
          {!canManage ? (
            <InlineFeedback
              compact
              description="Necesitas projects.integration.manage para conectar o sincronizar."
              title="Solo lectura"
              tone="warning"
            />
          ) : null}
          <Button
            disabled={!canManage || !projectKey || !host || !apiKey}
            loading={loading}
            type="submit"
            variant="primary"
          >
            Conectar
          </Button>
          <p className={styles.secureNote}>
            No se usa localStorage/sessionStorage para secretos.
          </p>
        </form>
      </CardBody>
    </Card>
  );
}

function ProjectConnectorMirrorList({
  mirrors,
  onSelect,
  selectedMirrorId,
}: {
  mirrors: ProjectConnectorMirror[];
  onSelect: (mirrorId: string) => void;
  selectedMirrorId?: string;
}) {
  return (
    <div className={styles.mirrorStack}>
      {mirrors.map((mirror) => (
        <button
          className={styles.mirrorCard}
          data-selected={mirror.id === selectedMirrorId}
          key={mirror.id}
          onClick={() => onSelect(mirror.id)}
          type="button"
        >
          <div className={styles.mirrorHeader}>
            <div>
              <small>{mirror.connectorKey ?? "connector"}</small>
              <h3>{mirror.connectorName ?? mirror.remoteConnectionId}</h3>
            </div>
            <Badge tone={getStatusTone(mirror.status)}>
              {statusLabels[mirror.status]}
            </Badge>
          </div>
          <p className={styles.mirrorDescription}>
            {mirror.host} · key prefix: {mirror.apiKeyPrefix ?? "redacted"}
          </p>
          {mirror.blockedReason ? (
            <p className={styles.blockedCopy}>
              blockedReason: {mirror.blockedReason}
            </p>
          ) : null}
          {mirror.revokeReason ? (
            <p className={styles.blockedCopy}>
              revokeReason: {mirror.revokeReason}
            </p>
          ) : null}
        </button>
      ))}
    </div>
  );
}

function ProjectConnectorMirrorDetail({
  canManage,
  loading,
  mirror,
  onSync,
  syncing,
}: {
  canManage: boolean;
  loading: boolean;
  mirror: ProjectConnectorMirror;
  onSync: (mirrorId: string) => void;
  syncing: boolean;
}) {
  const blockedOrRevoked =
    mirror.status === "BLOCKED" || mirror.status === "REVOKED";

  return (
    <Card>
      <CardHeader
        title="Detalle seguro"
        description="No incluye full API key ni payloads runtime remotos."
        action={
          <Button
            disabled={!canManage || loading || syncing}
            loading={syncing}
            onClick={() => onSync(mirror.id)}
            variant="primary"
          >
            Sincronizar
          </Button>
        }
      />
      <CardBody className={styles.detailStack}>
        <div className={styles.sectionHeader}>
          <div>
            <p>{mirror.remoteConnectionId}</p>
            <h3>{mirror.connectorName ?? "Conector remoto"}</h3>
            <span>{mirror.host}</span>
          </div>
          <Badge tone={getStatusTone(mirror.status)}>
            {statusLabels[mirror.status]}
          </Badge>
        </div>
        <dl className={styles.metadata}>
          <div>
            <dt>Project key</dt>
            <dd>{mirror.projectKey}</dd>
          </div>
          <div>
            <dt>API key prefix</dt>
            <dd>{mirror.apiKeyPrefix ?? "redacted"}</dd>
          </div>
          <div>
            <dt>Ultimo sync</dt>
            <dd>{mirror.lastSyncedAt ?? "Sin sync"}</dd>
          </div>
          <div>
            <dt>Conectado</dt>
            <dd>{mirror.connectedAt ?? "Pendiente"}</dd>
          </div>
        </dl>
        {blockedOrRevoked ? (
          <div className={styles.blockedPanel}>
            <InlineFeedback
              description={
                mirror.status === "BLOCKED"
                  ? `blockedReason: ${mirror.blockedReason ?? "Sin detalle remoto"}`
                  : `revokeReason: ${mirror.revokeReason ?? "Sin detalle remoto"}`
              }
              title={
                mirror.status === "BLOCKED"
                  ? "Conector bloqueado"
                  : "Conector revocado"
              }
              tone="warning"
            />
            <p className={styles.blockedCopy}>
              No se muestran endpoints runtime mientras el mirror este bloqueado o
              revocado.
            </p>
          </div>
        ) : (
          <ProjectConnectorEndpointsList endpoints={mirror.endpoints} />
        )}
      </CardBody>
    </Card>
  );
}

function ProjectConnectorEndpointsList({
  endpoints,
}: {
  endpoints: ProjectConnectorEndpointMirror[];
}) {
  if (endpoints.length === 0) {
    return (
      <p className={styles.emptyText}>
        El mirror aun no tiene endpoints activos sincronizados.
      </p>
    );
  }

  return (
    <section className={styles.detailStack}>
      <div className={styles.endpointHeader}>
        <div>
          <small>Endpoints mirror</small>
          <h4>Disponibles para futuras superficies runtime</h4>
        </div>
        <Badge tone="info">{endpoints.length} activos</Badge>
      </div>
      <div className={styles.endpointList}>
        {endpoints.map((endpoint) => (
          <article className={styles.endpointCard} key={endpoint.id}>
            <div className={styles.actions}>
              <Badge tone="neutral">{endpoint.method}</Badge>
              <strong>{endpoint.name}</strong>
            </div>
            <code className={styles.endpointPath}>{endpoint.path}</code>
            <span>{endpoint.key} · {endpoint.status}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

type Feedback = {
  tone: "success" | "danger" | "info" | "warning";
  title: string;
  description?: string;
};

function isForbidden(error: unknown) {
  return isApiError(error) && error.statusCode === 403;
}

function toFeedback(error: unknown, fallback: string): Feedback {
  if (isApiError(error)) {
    return {
      tone: "danger",
      title: error.message || fallback,
      description: `reasonCode: ${error.reasonCode}${error.requestId ? ` · requestId: ${error.requestId}` : ""}`,
    };
  }
  return { tone: "danger", title: fallback };
}

function getStatusTone(status: ProjectConnectorMirrorStatus): BadgeTone {
  if (status === "CONNECTED") return "success";
  if (status === "BLOCKED") return "warning";
  if (status === "REVOKED") return "danger";
  return "neutral";
}
