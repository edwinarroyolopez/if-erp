"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DynamicRoadmap } from "@/components/roadmap";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { isApiError } from "@/services/api/api-error";
import type {
  ProjectRoadmapImportIssue,
  ProjectRoadmapImportPreviewResponse,
  ProjectRoadmapPromptResponse,
} from "@/services/api/api-contracts";
import {
  useActivateProjectRoadmap,
  useCommitProjectRoadmapImport,
  usePrepareProjectRoadmapPrompt,
  usePreviewProjectRoadmapImport,
  useProject,
  useProjectContextSnapshots,
  useProjectRoadmaps,
} from "../projects.hooks";
import styles from "./ProjectRoadmapPage.module.css";

const roadmapSections = [
  {
    id: "roadmap",
    label: "Roadmap",
    description: "Ver la carretera activa del proyecto.",
  },
  {
    id: "create",
    label: "Crear roadmap",
    description: "Importar JSON desde un snapshot aprobado.",
  },
] as const;

type RoadmapSection = (typeof roadmapSections)[number]["id"];

export function ProjectRoadmapPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const snapshotsQuery = useProjectContextSnapshots(projectId, true);
  const roadmapsQuery = useProjectRoadmaps(projectId, true);
  const promptMutation = usePrepareProjectRoadmapPrompt(projectId);
  const previewMutation = usePreviewProjectRoadmapImport(projectId);
  const commitMutation = useCommitProjectRoadmapImport(projectId);
  const activateMutation = useActivateProjectRoadmap(projectId);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>("");
  const [roadmapDraft, setRoadmapDraft] = useState("");
  const [promptPanel, setPromptPanel] =
    useState<ProjectRoadmapPromptResponse | null>(null);
  const [roadmapJson, setRoadmapJson] = useState("");
  const [preview, setPreview] =
    useState<ProjectRoadmapImportPreviewResponse | null>(null);
  const [previewSourceJson, setPreviewSourceJson] = useState<string | null>(
    null,
  );
  const [selectedSection, setSelectedSection] =
    useState<RoadmapSection>("roadmap");
  const [issues, setIssues] = useState<ProjectRoadmapImportIssue[]>([]);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger" | "info";
    title: string;
    description?: string;
  } | null>(null);

  if (
    projectQuery.isPending ||
    snapshotsQuery.isPending ||
    roadmapsQuery.isPending
  ) {
    return (
      <DataPageState
        description="Cargando roadmap real."
        kind="loading"
        title="Roadmap"
      />
    );
  }
  if (
    isForbidden(projectQuery.error) ||
    isForbidden(snapshotsQuery.error) ||
    isForbidden(roadmapsQuery.error)
  ) {
    return (
      <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura del roadmap de este proyecto." />
    );
  }
  if (
    projectQuery.isError ||
    snapshotsQuery.isError ||
    roadmapsQuery.isError ||
    !projectQuery.data
  ) {
    return (
      <DataPageState
        description="No pudimos cargar roadmap/snapshots."
        kind="error"
        title="Roadmap"
      />
    );
  }

  const snapshots = snapshotsQuery.data?.items ?? [];
  const roadmaps = roadmapsQuery.data?.items ?? [];
  const activeRoadmap =
    roadmaps.find((roadmap) => roadmap.activeVersion) ?? roadmaps[0];
  const activeVersion = activeRoadmap?.activeVersion;
  const activeSection: RoadmapSection = activeVersion
    ? selectedSection
    : "create";
  const selectedSnapshot =
    snapshots.find((snapshot) => snapshot.id === selectedSnapshotId) ??
    snapshots[0];
  const canCommit = Boolean(
    preview && previewSourceJson === roadmapJson && issues.length === 0,
  );

  function preparePrompt() {
    if (!selectedSnapshot) return;
    promptMutation.mutate(
      {
        snapshotId: selectedSnapshot.id,
        roadmapDraft: roadmapDraft.trim() || undefined,
      },
      {
        onSuccess: (response) => {
          setPromptPanel(response);
          setFeedback({
            tone: "success",
            title: "Prompt roadmap preparado",
            description:
              "Copialo y usa una IA externa. InflightOS no llama proveedores IA.",
          });
        },
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo preparar prompt roadmap.")),
      },
    );
  }

  function previewImport() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(roadmapJson);
    } catch {
      setIssues([{ path: "$", message: "JSON invalido." }]);
      return;
    }
    previewMutation.mutate(parsed, {
      onSuccess: (response) => {
        setPreview(response);
        setPreviewSourceJson(roadmapJson);
        setIssues([]);
        setFeedback({
          tone: "success",
          title: "Preview roadmap listo",
          description: "No se escribio roadmap productivo.",
        });
      },
      onError: (error) => {
        setIssues(extractIssues(error));
        setFeedback(toFeedback(error, "El JSON roadmap no paso validacion."));
      },
    });
  }

  function commitImport() {
    if (!preview || !canCommit) return;
    const parsed = JSON.parse(roadmapJson) as unknown;
    commitMutation.mutate(
      { roadmapImport: parsed, previewToken: preview.previewToken },
      {
        onSuccess: (roadmap) =>
          setFeedback({
            tone: "success",
            title: "Roadmap importado",
            description: `Versiones: ${roadmap.versions.length}. Activa la version para publicarla.`,
          }),
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo confirmar roadmap.")),
      },
    );
  }

  function activateLatest() {
    if (!activeRoadmap) return;
    activateMutation.mutate(activeRoadmap.id, {
      onSuccess: () =>
        setFeedback({
          tone: "success",
          title: "Roadmap activado",
          description:
            "La carretera dinamica usa la version activa desde backend.",
        }),
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo activar roadmap.")),
    });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p>Project OS · Roadmap</p>
          <h1>Roadmap · {projectQuery.data.key}</h1>
          <span>
            Versionado desde snapshots aprobados, sin proveedores IA externos.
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

      {activeVersion ? (
        <nav className={styles.sectionNavigation} aria-label="Roadmap">
          {roadmapSections.map((section) => (
            <button
              aria-current={activeSection === section.id ? "page" : undefined}
              className={styles.sectionButton}
              key={section.id}
              onClick={() => setSelectedSection(section.id)}
              type="button"
            >
              <span>{section.label}</span>
              <small>{section.description}</small>
            </button>
          ))}
        </nav>
      ) : null}

      {activeSection === "roadmap" ? (
        <DynamicRoadmap version={activeVersion} />
      ) : (
        <Card>
          <CardHeader
            title="Import roadmap desde snapshot"
            description="Selecciona snapshot, genera prompt, pega JSON externo, preview y commit versionado."
          />
          <CardBody>
            <div className={styles.importGrid}>
              <label>
                Snapshot
                <select
                  disabled={snapshots.length === 0}
                  onChange={(event) => setSelectedSnapshotId(event.target.value)}
                  value={selectedSnapshot?.id ?? ""}
                >
                  {snapshots.map((snapshot) => (
                    <option key={snapshot.id} value={snapshot.id}>
                      {snapshot.snapshotKey} ·{" "}
                      {snapshot.approvedDocumentationHash.slice(0, 12)}
                    </option>
                  ))}
                </select>
              </label>
              {snapshots.length === 0 ? (
                <InlineFeedback
                  compact
                  description="Crea un snapshot de contexto desde documentacion aprobada antes de roadmap."
                  title="Snapshot requerido"
                  tone="info"
                />
              ) : null}
              <label>
                Borrador de roadmap opcional
                <textarea
                  aria-label="Borrador roadmap opcional"
                  maxLength={60000}
                  onChange={(event) => setRoadmapDraft(event.target.value)}
                  placeholder="Pega aqui un borrador, notas o roadmap 30/90/180/365 para enriquecer el prompt. No pegues secretos, tokens ni credenciales. Las paginas aprobadas siguen siendo la fuente trazable."
                  rows={8}
                  value={roadmapDraft}
                />
              </label>
              <div className={styles.actions}>
                <Button
                  disabled={!selectedSnapshot}
                  loading={promptMutation.isPending}
                  onClick={preparePrompt}
                  variant="primary"
                >
                  Generar prompt roadmap
                </Button>
                <Button
                  disabled={!promptPanel}
                  onClick={() =>
                    promptPanel &&
                    navigator.clipboard.writeText(promptPanel.prompt)
                  }
                >
                  Copiar prompt
                </Button>
              </div>
              {promptPanel ? (
                <textarea
                  aria-label="Prompt roadmap completo"
                  readOnly
                  rows={8}
                  value={promptPanel.prompt}
                />
              ) : null}
              <label>
                JSON roadmap externo
                <textarea
                  onChange={(event) => {
                    setRoadmapJson(event.target.value);
                    if (
                      previewSourceJson &&
                      event.target.value !== previewSourceJson
                    )
                      setIssues([
                        {
                          path: "$",
                          message: "JSON cambio despues del preview.",
                        },
                      ]);
                  }}
                  rows={10}
                  value={roadmapJson}
                />
              </label>
              <div className={styles.actions}>
                <Button
                  disabled={!roadmapJson.trim()}
                  loading={previewMutation.isPending}
                  onClick={previewImport}
                  variant="primary"
                >
                  Preview roadmap
                </Button>
                <Button
                  disabled={!canCommit}
                  loading={commitMutation.isPending}
                  onClick={commitImport}
                >
                  Commit version
                </Button>
                <Button
                  disabled={!activeRoadmap?.latestVersionId}
                  loading={activateMutation.isPending}
                  onClick={activateLatest}
                >
                  Activar roadmap
                </Button>
              </div>
              {issues.length > 0 ? (
                <div className={styles.issues}>
                  {issues.map((issue) => (
                    <p key={`${issue.path}-${issue.message}`}>
                      <code>{issue.path}</code> {issue.message}
                    </p>
                  ))}
                </div>
              ) : null}
              {preview ? (
                <div className={styles.preview}>
                  Preview: {preview.summary.milestones} milestones ·{" "}
                  {preview.summary.epics} epics ·{" "}
                  {preview.summary.backlogCandidates} candidatos backlog
                </div>
              ) : null}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function isForbidden(error: unknown) {
  return isApiError(error) && error.statusCode === 403;
}

function toFeedback(error: unknown, fallback: string) {
  if (isApiError(error))
    return {
      tone: "danger" as const,
      title: error.message || fallback,
      description: `reasonCode: ${error.reasonCode}${error.requestId ? ` · requestId: ${error.requestId}` : ""}`,
    };
  return { tone: "danger" as const, title: fallback };
}

function extractIssues(error: unknown): ProjectRoadmapImportIssue[] {
  if (!isApiError(error))
    return [{ path: "$", message: "Error no clasificado." }];
  const metadata = error.metadata as
    | { errors?: ProjectRoadmapImportIssue[] }
    | undefined;
  return Array.isArray(metadata?.errors)
    ? metadata.errors
    : [{ path: "$", message: error.message }];
}
