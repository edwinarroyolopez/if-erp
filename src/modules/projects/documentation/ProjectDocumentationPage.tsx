"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { isApiError } from "@/services/api/api-error";
import type {
  ProjectDocumentImportIssue,
  ProjectDocumentImportPreviewResponse,
  ProjectDocumentPage,
  ProjectDocumentPageType,
  ProjectDocumentationPromptResponse,
} from "@/services/api/api-contracts";
import {
  useApproveProjectDocumentPage,
  useArchiveProjectDocumentPage,
  useCommitProjectDocumentImport,
  useCreateProjectContextSnapshot,
  useCreateProjectDocumentPage,
  usePrepareProjectDocumentationInterviewPrompt,
  useProject,
  useProjectContextSnapshots,
  useProjectDocumentPages,
  usePreviewProjectDocumentImport,
  useReorderProjectDocumentPages,
  useSubmitProjectDocumentPageReview,
  useUpdateProjectDocumentPage,
} from "../projects.hooks";
import { DocumentIndex } from "./DocumentIndex";
import { DocumentInspector } from "./DocumentInspector";
import { DocumentStatusBadge } from "./DocumentStatusBadge";
import { VersionBadge } from "./VersionBadge";
import styles from "./ProjectDocumentationPage.module.css";

const pageTypes: ProjectDocumentPageType[] = [
  "OVERVIEW",
  "OBJECTIVES",
  "SCOPE",
  "TECHNOLOGIES",
  "REQUIREMENTS",
  "ARCHITECTURE",
  "TEAM",
  "DEPENDENCIES",
  "DELIVERABLES",
  "DELIVERY",
  "RISKS",
  "DECISIONS",
  "CUSTOM",
  "NOTES",
];

const documentationSections = [
  {
    id: "pages",
    label: "Páginas",
    description: "Crear, editar y revisar contenido documental.",
  },
  {
    id: "import",
    label: "Importar con IA",
    description: "Pegar y validar JSON producido por una IA externa.",
  },
  {
    id: "context",
    label: "Contexto para roadmap",
    description: "Congelar documentación aprobada como fuente estable.",
  },
] as const;

type DocumentationSection = (typeof documentationSections)[number]["id"];

const pageTypeLabels: Record<ProjectDocumentPageType, string> = {
  OVERVIEW: "Descripción general",
  OBJECTIVES: "Objetivos",
  SCOPE: "Alcance",
  TECHNOLOGIES: "Tecnologías",
  REQUIREMENTS: "Requisitos",
  ARCHITECTURE: "Arquitectura",
  TEAM: "Equipo",
  DEPENDENCIES: "Dependencias",
  DELIVERABLES: "Entregables",
  DELIVERY: "Entrega",
  RISKS: "Riesgos",
  DECISIONS: "Decisiones",
  CUSTOM: "Personalizada",
  NOTES: "Notas",
};

type FormState = {
  title: string;
  slug: string;
  summary: string;
  bodyMarkdown: string;
  pageType: ProjectDocumentPageType;
  facts: string;
  assumptions: string;
  decisions: string;
  risks: string;
  openQuestions: string;
};

const emptyForm: FormState = {
  title: "",
  slug: "",
  summary: "",
  bodyMarkdown: "",
  pageType: "OVERVIEW",
  facts: "",
  assumptions: "",
  decisions: "",
  risks: "",
  openQuestions: "",
};

export function ProjectDocumentationPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isNavigating, startNavigation] = useTransition();
  const projectQuery = useProject(projectId, true);
  const pagesQuery = useProjectDocumentPages(projectId, true);
  const snapshotsQuery = useProjectContextSnapshots(projectId, true);
  const createSnapshotMutation = useCreateProjectContextSnapshot(projectId);
  const createMutation = useCreateProjectDocumentPage(projectId);
  const updateMutation = useUpdateProjectDocumentPage(projectId);
  const submitReviewMutation = useSubmitProjectDocumentPageReview(projectId);
  const approveMutation = useApproveProjectDocumentPage(projectId);
  const archiveMutation = useArchiveProjectDocumentPage(projectId);
  const reorderMutation = useReorderProjectDocumentPages(projectId);
  const promptMutation =
    usePrepareProjectDocumentationInterviewPrompt(projectId);
  const previewImportMutation = usePreviewProjectDocumentImport(projectId);
  const commitImportMutation = useCommitProjectDocumentImport(projectId);
  const [selectedPageId, setSelectedPageId] = useState<string | undefined>();
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formOwnerId, setFormOwnerId] = useState<string | undefined>();
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger" | "info";
    title: string;
    description?: string;
  } | null>(null);
  const [promptPanel, setPromptPanel] =
    useState<ProjectDocumentationPromptResponse | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [importJson, setImportJson] = useState("");
  const [preview, setPreview] =
    useState<ProjectDocumentImportPreviewResponse | null>(null);
  const [previewSourceJson, setPreviewSourceJson] = useState<string | null>(
    null,
  );
  const [previewErrors, setPreviewErrors] = useState<
    ProjectDocumentImportIssue[]
  >([]);
  const [previewRequestId, setPreviewRequestId] = useState<
    string | undefined
  >();
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<
    string | undefined
  >();

  const pages = pagesQuery.data?.items ?? [];
  const snapshots = snapshotsQuery.data?.items ?? [];
  const approvedPages = pages.filter((page) => page.status === "APPROVED");
  const requestedSection = searchParams.get("section");
  const activeSection = isDocumentationSection(requestedSection)
    ? requestedSection
    : "pages";
  const contextStatus = snapshots.length
    ? `${snapshots.length} contexto${snapshots.length === 1 ? "" : "s"}`
    : approvedPages.length
      ? "Listo para crear"
      : "Sin páginas aprobadas";
  const selectedSnapshot =
    snapshots.find((snapshot) => snapshot.id === selectedSnapshotId) ??
    snapshots[0];
  const effectiveSelectedPageId = isCreating
    ? undefined
    : (selectedPageId ?? pages[0]?.id);
  const selectedPage = isCreating
    ? undefined
    : pages.find((page) => page.id === effectiveSelectedPageId);
  const activeFormOwnerId = isCreating ? "new" : selectedPage?.id;
  const activeForm =
    formOwnerId === activeFormOwnerId
      ? form
      : selectedPage
        ? toFormState(selectedPage)
        : form;
  const isApproved = selectedPage?.status === "APPROVED";
  const isArchived = selectedPage?.status === "ARCHIVED";
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const canCommitImport = Boolean(
    preview && previewErrors.length === 0 && previewSourceJson === importJson,
  );

  if (
    projectQuery.isPending ||
    pagesQuery.isPending ||
    snapshotsQuery.isPending
  ) {
    return (
      <DataPageState
        description="Cargando páginas documentales."
        kind="loading"
        title="Documentación"
      />
    );
  }

  if (
    isForbidden(projectQuery.error) ||
    isForbidden(pagesQuery.error) ||
    isForbidden(snapshotsQuery.error)
  ) {
    return (
      <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de la documentación de este proyecto." />
    );
  }

  if (
    projectQuery.isError ||
    pagesQuery.isError ||
    snapshotsQuery.isError ||
    !projectQuery.data
  ) {
    return (
      <DataPageState
        description="No pudimos cargar la documentación del proyecto."
        kind="error"
        onRetry={() => {
          void projectQuery.refetch();
          void pagesQuery.refetch();
          void snapshotsQuery.refetch();
        }}
        title="Documentación"
      />
    );
  }

  function handleCreateStart() {
    setSelectedPageId(undefined);
    setIsCreating(true);
    setForm(emptyForm);
    setFormOwnerId("new");
    setFeedback({
      tone: "info",
        title: "Nueva página",
        description: "Completa título y contenido para crear el borrador.",
    });
  }

  function handleSelect(pageId: string) {
    const page = pages.find((candidate) => candidate.id === pageId);
    setIsCreating(false);
    setSelectedPageId(pageId);
    if (page) {
      setForm(toFormState(page));
      setFormOwnerId(page.id);
    }
    setFeedback(null);
  }

  function updateForm(nextForm: FormState) {
    setForm(nextForm);
    setFormOwnerId(activeFormOwnerId);
  }

  function handleSave() {
    setFeedback(null);
    const payload = buildPayload(activeForm);
    if (!payload.title.trim()) {
      setFeedback({
        tone: "danger",
        title: "Título requerido",
        description: "La página necesita un título antes de guardar.",
      });
      return;
    }

    if (isCreating) {
      createMutation.mutate(payload, {
        onSuccess: (page) => {
          setIsCreating(false);
          setSelectedPageId(page.id);
          setForm(toFormState(page));
          setFormOwnerId(page.id);
          setFeedback({
            tone: "success",
            title: "Página creada",
            description: "El borrador quedó guardado.",
          });
        },
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo crear la página.")),
      });
      return;
    }

    if (!selectedPage || isApproved || isArchived) {
      setFeedback({
        tone: "danger",
        title: "Edicion bloqueada",
        description:
          "Las páginas aprobadas o archivadas no se editan en sitio.",
      });
      return;
    }

    updateMutation.mutate(
      {
        pageId: selectedPage.id,
        payload: { ...payload, expectedVersion: selectedPage.version },
      },
      {
        onSuccess: (page) => {
          setSelectedPageId(page.id);
          setForm(toFormState(page));
          setFormOwnerId(page.id);
          setFeedback({
            tone: "success",
            title: "Página guardada",
            description: `Versión actual ${page.version}.`,
          });
        },
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo guardar la página.")),
      },
    );
  }

  function handleSubmitReview() {
    if (!selectedPage) {
      return;
    }
    submitReviewMutation.mutate(selectedPage, {
      onSuccess: (page) =>
        setFeedback({
          tone: "success",
          title: "Enviada a revisión",
          description: `Versión ${page.version}.`,
        }),
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo enviar a revisión.")),
    });
  }

  function handleApprove() {
    if (!selectedPage) {
      return;
    }
    approveMutation.mutate(selectedPage, {
      onSuccess: (page) =>
        setFeedback({
          tone: "success",
          title: "Página aprobada",
          description: `Versión inmutable ${page.version}.`,
        }),
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo aprobar la página.")),
    });
  }

  function handleArchive() {
    if (!selectedPage) {
      return;
    }
    archiveMutation.mutate(selectedPage, {
      onSuccess: (page) =>
        setFeedback({
          tone: "success",
          title: "Página archivada",
          description: `Estado actual ${page.status}.`,
        }),
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo archivar la página.")),
    });
  }

  function handleMove(pageId: string, direction: "up" | "down") {
    const currentIndex = pages.findIndex((page) => page.id === pageId);
    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= pages.length) {
      return;
    }
    const reordered = [...pages];
    const [movedPage] = reordered.splice(currentIndex, 1);
    reordered.splice(targetIndex, 0, movedPage);
    reorderMutation.mutate(
      reordered.map((page, index) => ({ id: page.id, sortOrder: index })),
      {
        onSuccess: () =>
          setFeedback({
            tone: "success",
            title: "Índice reordenado",
            description: "El orden quedó guardado.",
          }),
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo reordenar.")),
      },
    );
  }

  function handlePrepareInterview() {
    setFeedback(null);
    promptMutation.mutate(undefined, {
      onSuccess: (response) => {
        setPromptPanel(response);
        setFeedback({
          tone: "success",
          title: "Prompt documental preparado",
          description:
            "Cópialo y úsalo con una IA externa. InflightOS no llama a proveedores de IA.",
        });
      },
      onError: (error) =>
        setFeedback(
          toFeedback(error, "No se pudo preparar el prompt documental."),
        ),
    });
  }

  async function handleCopyPrompt() {
    if (!promptPanel) {
      return;
    }
    try {
      await navigator.clipboard.writeText(promptPanel.prompt);
      setCopyFeedback("Prompt copiado al portapapeles.");
    } catch {
      setCopyFeedback(
        "No se pudo validar el portapapeles en este navegador; el prompt completo está visible para copiar manualmente.",
      );
    }
  }

  function handlePreviewImport() {
    setPreview(null);
    setPreviewSourceJson(null);
    setPreviewErrors([]);
    setPreviewRequestId(undefined);
    setFeedback(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(importJson);
    } catch {
      setPreviewErrors([
        { path: "$", message: "El contenido pegado no es JSON válido." },
      ]);
      setFeedback({
        tone: "danger",
        title: "JSON inválido",
        description: "Corrige la sintaxis antes de previsualizar.",
      });
      return;
    }
    previewImportMutation.mutate(parsed, {
      onSuccess: (response) => {
        setPreview(response);
        setPreviewSourceJson(importJson);
        setFeedback({
          tone: "success",
          title: "Preview listo",
          description:
            "No se crearon páginas. Confirma la importación para escribir.",
        });
      },
      onError: (error) => {
        setPreviewErrors(extractImportIssues(error));
        setPreviewRequestId(isApiError(error) ? error.requestId : undefined);
        setFeedback(
          toFeedback(error, "El JSON documental no paso la validacion."),
        );
      },
    });
  }

  function handleCommitImport() {
    if (!preview || !canCommitImport) {
      return;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(importJson);
    } catch {
      setPreviewErrors([
        { path: "$", message: "El contenido pegado ya no es JSON válido." },
      ]);
      return;
    }
    commitImportMutation.mutate(
      { documentImport: parsed, previewToken: preview.previewToken },
      {
        onSuccess: (response) => {
          setPreview(null);
          setPreviewSourceJson(null);
          setPreviewErrors([]);
          setFeedback({
            tone: "success",
            title: "Importación confirmada",
            description: `${response.summary.pagesCreated} páginas en borrador creadas.`,
          });
        },
        onError: (error) => {
          setPreviewErrors(extractImportIssues(error));
          setPreviewRequestId(isApiError(error) ? error.requestId : undefined);
          setFeedback(
            toFeedback(error, "No se pudo confirmar la importación."),
          );
        },
      },
    );
  }

  function handleCreateSnapshot() {
    if (approvedPages.length === 0) {
      setFeedback({
        tone: "danger",
        title: "Snapshot bloqueado",
        description:
          "Aprueba al menos una página documental antes de crear un contexto para roadmap.",
      });
      return;
    }
    createSnapshotMutation.mutate(undefined, {
      onSuccess: (snapshot) => {
        setSelectedSnapshotId(snapshot.id);
        setFeedback({
          tone: "success",
          title: "Contexto para roadmap creado",
          description: `${snapshot.sourcePageIds.length} páginas aprobadas quedaron congeladas.`,
        });
      },
      onError: (error) =>
        setFeedback(
          toFeedback(error, "No se pudo crear el snapshot de contexto."),
        ),
    });
  }

  function handleSectionChange(section: DocumentationSection) {
    const params = new URLSearchParams(searchParams.toString());
    if (section === "pages") {
      params.delete("section");
    } else {
      params.set("section", section);
    }
    const query = params.toString();
    startNavigation(() => {
      window.history.pushState(
        null,
        "",
        `/projects/${projectId}/documentation${query ? `?${query}` : ""}`,
      );
    });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <nav aria-label="Ruta" className={styles.breadcrumb}>
            <Link href="/projects">Proyectos</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/projects/${projectId}`}>{projectQuery.data.name}</Link>
            <span aria-hidden="true">/</span>
            <span>Documentación</span>
          </nav>
          <p className={styles.kicker}>Project OS</p>
          <h1>Documentación</h1>
          <p>
            Contenido versionado para alinear alcance, decisiones y contexto de
            roadmap.
          </p>
          <dl className={styles.summaryGrid} aria-label="Resumen documental">
            <div>
              <dt>Páginas</dt>
              <dd>{pages.length}</dd>
            </div>
            <div>
              <dt>Aprobadas</dt>
              <dd>{approvedPages.length}</dd>
            </div>
            <div>
              <dt>Contexto</dt>
              <dd>{contextStatus}</dd>
            </div>
          </dl>
        </div>
        <div className={styles.headerActions}>
          {activeSection === "pages" ? (
            <Button onClick={handleCreateStart} variant="primary">
              Nueva página
            </Button>
          ) : null}
          <Button
            loading={isNavigating}
            onClick={() =>
              startNavigation(() => router.push(`/projects/${projectId}`))
            }
            variant="secondary"
          >
            Abrir proyecto
          </Button>
        </div>
      </header>

      <nav className={styles.sectionNavigation} aria-label="Documentación">
        {documentationSections.map((section) => (
          <button
            aria-current={activeSection === section.id ? "page" : undefined}
            className={styles.sectionButton}
            key={section.id}
            onClick={() => handleSectionChange(section.id)}
            type="button"
          >
            <span>{section.label}</span>
            <small>{section.description}</small>
          </button>
        ))}
      </nav>

      {feedback ? (
        <InlineFeedback
          description={feedback.description}
          title={feedback.title}
          tone={feedback.tone}
        />
      ) : null}

      {activeSection === "context" ? (
        <Card>
        <CardHeader
          title="Contexto para roadmap"
          description="Congela una versión de la documentación aprobada para que el roadmap conserve una fuente estable."
        />
        <CardBody>
          <div className={styles.snapshotPanel}>
            <div className={styles.importActions}>
              <Button
                disabled={approvedPages.length === 0}
                loading={createSnapshotMutation.isPending}
                onClick={handleCreateSnapshot}
                variant="primary"
              >
                Crear contexto
              </Button>
              <span className={styles.inlineNote}>
                {approvedPages.length > 0
                  ? `${approvedPages.length} páginas aprobadas disponibles.`
                  : "No hay páginas aprobadas; aprueba documentación antes de crear contexto."}
              </span>
            </div>
            {snapshots.length === 0 ? (
              <InlineFeedback
                compact
                description="El roadmap podrá seleccionar contextos cuando exista al menos uno."
                title="Sin contextos"
                tone="info"
              />
            ) : (
              <div className={styles.snapshotGrid}>
                <ul className={styles.snapshotList}>
                  {snapshots.map((snapshot) => (
                    <li key={snapshot.id}>
                      <button
                        aria-current={
                          selectedSnapshot?.id === snapshot.id
                            ? "page"
                            : undefined
                        }
                        onClick={() => setSelectedSnapshotId(snapshot.id)}
                        type="button"
                      >
                        <strong>{snapshot.title}</strong>
                        <span>
                          {snapshot.snapshotKey} ·{" "}
                          {new Date(snapshot.createdAt).toLocaleString()}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {selectedSnapshot ? (
                  <dl className={styles.metaGrid}>
                    <dt>Hash</dt>
                    <dd>
                      <code>{selectedSnapshot.approvedDocumentationHash}</code>
                    </dd>
                    <dt>Páginas fuente</dt>
                    <dd>{selectedSnapshot.sourcePageIds.length}</dd>
                    <dt>Versiones incluidas</dt>
                    <dd>
                      <code>
                        {JSON.stringify(selectedSnapshot.sourcePageVersions)}
                      </code>
                    </dd>
                    <dt>Creado</dt>
                    <dd>
                      {new Date(selectedSnapshot.createdAt).toLocaleString()}
                    </dd>
                    <dt>Resumen</dt>
                    <dd>
                      {selectedSnapshot.contentSummary ||
                        "Sin resumen textual."}
                    </dd>
                  </dl>
                ) : null}
              </div>
            )}
          </div>
        </CardBody>
        </Card>
      ) : null}

      {activeSection === "import" ? (
        <Card>
        <CardHeader
          title="Importar con IA"
          description="Genera un prompt versionado, pega aquí el JSON final y revisa la previsualización antes de crear páginas."
        />
        <CardBody>
          <div className={styles.importFlow}>
            <div className={styles.importActions}>
              <Button
                loading={promptMutation.isPending}
                onClick={handlePrepareInterview}
                variant="primary"
              >
                Preparar entrevista
              </Button>
              <Button disabled={!promptPanel} onClick={handleCopyPrompt}>
                Copiar prompt
              </Button>
              {copyFeedback ? (
                <span className={styles.inlineNote}>{copyFeedback}</span>
              ) : null}
            </div>

            {promptPanel ? (
              <section
                className={styles.promptPanel}
                aria-label="Prompt documental preparado"
              >
                <div className={styles.versionGrid}>
                  <span>
                    Prompt: <strong>{promptPanel.promptTemplateVersion}</strong>
                  </span>
                  <span>
                    Contrato: <strong>{promptPanel.contractVersion}</strong>
                  </span>
                  <span>
                    Schema esperado:{" "}
                    <strong>{promptPanel.expectedSchemaVersion}</strong>
                  </span>
                </div>
                <ol className={styles.instructionsList}>
                  {promptPanel.instructions.map((instruction) => (
                    <li key={instruction}>{instruction}</li>
                  ))}
                </ol>
                <label className={styles.importLabel}>
                  Prompt completo
                  <textarea readOnly rows={10} value={promptPanel.prompt} />
                </label>
              </section>
            ) : null}

            <section
              className={styles.importPanel}
              aria-label="Importar JSON documental"
            >
              <label className={styles.importLabel}>
                JSON documental
                <textarea
                  onChange={(event) => {
                    setImportJson(event.target.value);
                    if (
                      previewSourceJson &&
                      event.target.value !== previewSourceJson
                    ) {
                      setPreviewErrors([
                        {
                          path: "$",
                          message:
                            "El JSON cambió después de previsualizar; vuelve a validar antes de confirmar.",
                        },
                      ]);
                    }
                  }}
                  placeholder="Pega aquí el JSON final producido por la IA externa"
                  rows={10}
                  value={importJson}
                />
              </label>
              <div className={styles.importActions}>
                <Button
                  disabled={!importJson.trim()}
                  loading={previewImportMutation.isPending}
                  onClick={handlePreviewImport}
                  variant="primary"
                >
                  Validar y previsualizar
                </Button>
                <Button
                  disabled={!canCommitImport || commitImportMutation.isPending}
                  loading={commitImportMutation.isPending}
                  onClick={handleCommitImport}
                >
                  {preview ? `Importar ${preview.summary.pagesToCreate} páginas` : "Importar páginas"}
                </Button>
              </div>
              {previewRequestId ? (
                <InlineFeedback
                  compact
                  description={`requestId: ${previewRequestId}`}
                  title="Error de validación"
                  tone="danger"
                />
              ) : null}
              {previewErrors.length > 0 ? (
                <div className={styles.issueList} role="alert">
                  <strong>Errores de validación</strong>
                  <ul>
                    {previewErrors.map((issue) => (
                      <li key={`${issue.path}-${issue.message}`}>
                        <code>{issue.path}</code> {issue.message}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {preview?.warnings.length ? (
                <div className={styles.warningList}>
                  <strong>Advertencias</strong>
                  <ul>
                    {preview.warnings.map((warning) => (
                      <li key={`${warning.path}-${warning.message}`}>
                        <code>{warning.path}</code> {warning.message}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {preview ? (
                <div
                  className={styles.previewPanel}
                  aria-label="Preview documental"
                >
                  <div className={styles.versionGrid}>
                    <span>
                      Páginas: <strong>{preview.summary.pagesToCreate}</strong>
                    </span>
                    <span>
                      Checklist:{" "}
                      <strong>{preview.summary.checklistItems}</strong>
                    </span>
                    <span>
                      Hechos: <strong>{preview.summary.facts}</strong>
                    </span>
                    <span>
                      Supuestos:{" "}
                      <strong>{preview.summary.assumptions}</strong>
                    </span>
                    <span>
                      Decisiones: <strong>{preview.summary.decisions}</strong>
                    </span>
                    <span>
                      Riesgos: <strong>{preview.summary.risks}</strong>
                    </span>
                  </div>
                  <ul className={styles.previewPages}>
                    {preview.pagesToCreate.map((page) => (
                      <li key={page.clientReference}>
                        <strong>{page.title}</strong>
                        <span>
                          <code>{page.slug}</code> · {pageTypeLabels[page.pageType]}
                        </span>
                        <span>
                          Checklist {page.checklistCount} · Hechos {page.factsCount} · Supuestos {page.assumptionsCount} · Decisiones {page.decisionsCount} · Riesgos {page.risksCount}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          </div>
        </CardBody>
        </Card>
      ) : null}

      {activeSection === "pages" ? (
        <div className={styles.workspace}>
        <DocumentIndex
          onCreate={handleCreateStart}
          onImport={() => handleSectionChange("import")}
          onMove={handleMove}
          onSelect={handleSelect}
          pages={pages}
          reordering={reorderMutation.isPending}
          selectedPageId={selectedPage?.id}
        />

        <main className={styles.editorPanel}>
          <div className={styles.editorHeader}>
            <div>
              <h2>
                {isCreating
                  ? "Nueva página"
                  : (selectedPage?.title ?? "Documenta este proyecto")}
              </h2>
              {selectedPage ? (
                <div className={styles.headerBadges}>
                  <DocumentStatusBadge status={selectedPage.status} />
                  <VersionBadge version={selectedPage.version} />
                </div>
              ) : null}
            </div>
            {isCreating || selectedPage ? (
              <div className={styles.actionRow}>
              <Button
                disabled={
                  !isCreating && (!selectedPage || isApproved || isArchived)
                }
                loading={isSaving}
                onClick={handleSave}
                variant="primary"
              >
                Guardar
              </Button>
              <Button
                disabled={
                  !selectedPage ||
                  selectedPage.status !== "DRAFT" ||
                  submitReviewMutation.isPending
                }
                onClick={handleSubmitReview}
              >
                Enviar a revisión
              </Button>
              <Button
                disabled={
                  !selectedPage ||
                  selectedPage.status !== "IN_REVIEW" ||
                  approveMutation.isPending
                }
                onClick={handleApprove}
              >
                Aprobar
              </Button>
              <Button
                disabled={
                  !selectedPage || isArchived || archiveMutation.isPending
                }
                onClick={handleArchive}
                variant="danger"
              >
                Archivar
              </Button>
              </div>
            ) : null}
          </div>

          {!isCreating && !selectedPage ? (
            <EmptyState
              className={styles.editorEmptyState}
              description="El editor se habilita cuando creas una página manual o importas contenido validado desde una IA externa."
              primaryAction={<Button onClick={handleCreateStart} variant="primary">Crear primera página</Button>}
              secondaryAction={<Button onClick={() => handleSectionChange("import")}>Importar con IA</Button>}
              title="No hay una página para editar"
              variant="documents"
            />
          ) : (
            <form
              className={styles.form}
              onSubmit={(event) => {
                event.preventDefault();
                handleSave();
              }}
            >
              {isApproved ? (
                <InlineFeedback
                  compact
                  description="Para cambios posteriores se necesita una nueva versión; esta página no se muta en sitio."
                  title="Página aprobada inmutable"
                  tone="info"
                />
              ) : null}
              <label>
                Título
                <input
                  disabled={isApproved || isArchived}
                  onChange={(event) =>
                    updateForm({ ...activeForm, title: event.target.value })
                  }
                  value={activeForm.title}
                />
              </label>
              <label>
                Slug
                <input
                  disabled={isApproved || isArchived}
                  onChange={(event) =>
                    updateForm({ ...activeForm, slug: event.target.value })
                  }
                  placeholder="Se genera desde el título si queda vacío"
                  value={activeForm.slug}
                />
              </label>
              <label>
                Tipo
                <select
                  disabled={isApproved || isArchived}
                  onChange={(event) =>
                    updateForm({
                      ...activeForm,
                      pageType: event.target.value as ProjectDocumentPageType,
                    })
                  }
                  value={activeForm.pageType}
                >
                  {pageTypes.map((pageType) => (
                    <option key={pageType} value={pageType}>
                      {pageTypeLabels[pageType]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Resumen
                <textarea
                  disabled={isApproved || isArchived}
                  onChange={(event) =>
                    updateForm({ ...activeForm, summary: event.target.value })
                  }
                  rows={3}
                  value={activeForm.summary}
                />
              </label>
              <label>
                Markdown
                <textarea
                  disabled={isApproved || isArchived}
                  onChange={(event) =>
                    updateForm({
                      ...activeForm,
                      bodyMarkdown: event.target.value,
                    })
                  }
                  rows={12}
                  value={activeForm.bodyMarkdown}
                />
              </label>
              <div className={styles.traceabilityInputs}>
                <TraceTextarea
                  disabled={isApproved || isArchived}
                  label="Hechos"
                  onChange={(value) =>
                    updateForm({ ...activeForm, facts: value })
                  }
                  value={activeForm.facts}
                />
                <TraceTextarea
                  disabled={isApproved || isArchived}
                  label="Supuestos"
                  onChange={(value) =>
                    updateForm({ ...activeForm, assumptions: value })
                  }
                  value={activeForm.assumptions}
                />
                <TraceTextarea
                  disabled={isApproved || isArchived}
                  label="Decisiones"
                  onChange={(value) =>
                    updateForm({ ...activeForm, decisions: value })
                  }
                  value={activeForm.decisions}
                />
                <TraceTextarea
                  disabled={isApproved || isArchived}
                  label="Riesgos"
                  onChange={(value) =>
                    updateForm({ ...activeForm, risks: value })
                  }
                  value={activeForm.risks}
                />
                <TraceTextarea
                  disabled={isApproved || isArchived}
                  label="Preguntas abiertas"
                  onChange={(value) =>
                    updateForm({ ...activeForm, openQuestions: value })
                  }
                  value={activeForm.openQuestions}
                />
              </div>
            </form>
          )}
        </main>

        <DocumentInspector hasPages={pages.length > 0} isCreating={isCreating} page={selectedPage} />
        </div>
      ) : null}
    </div>
  );
}

function isDocumentationSection(
  value: string | null,
): value is DocumentationSection {
  return documentationSections.some((section) => section.id === value);
}

function TraceTextarea({
  disabled,
  label,
  onChange,
  value,
}: {
  disabled: boolean;
  label: string;
  onChange(value: string): void;
  value: string;
}) {
  return (
    <label>
      {label}
      <textarea
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        value={value}
      />
    </label>
  );
}

function toFormState(page: ProjectDocumentPage): FormState {
  return {
    title: page.title,
    slug: page.slug,
    summary: page.summary ?? "",
    bodyMarkdown: page.bodyMarkdown ?? "",
    pageType: page.pageType,
    facts: page.facts.join("\n"),
    assumptions: page.assumptions.join("\n"),
    decisions: page.decisions.join("\n"),
    risks: page.risks.join("\n"),
    openQuestions: page.openQuestions.join("\n"),
  };
}

function buildPayload(form: FormState) {
  return {
    title: form.title,
    ...(form.slug.trim() ? { slug: form.slug } : {}),
    summary: form.summary,
    bodyMarkdown: form.bodyMarkdown,
    pageType: form.pageType,
    facts: splitLines(form.facts),
    assumptions: splitLines(form.assumptions),
    decisions: splitLines(form.decisions),
    risks: splitLines(form.risks),
    openQuestions: splitLines(form.openQuestions),
  };
}

function splitLines(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function isForbidden(error: unknown) {
  return isApiError(error) && error.statusCode === 403;
}

function toFeedback(error: unknown, fallback: string) {
  if (isApiError(error)) {
    return {
      tone: "danger" as const,
      title: error.message || fallback,
      description: `reasonCode: ${error.reasonCode}${error.requestId ? ` · requestId: ${error.requestId}` : ""}`,
    };
  }

  return { tone: "danger" as const, title: fallback };
}

function extractImportIssues(error: unknown): ProjectDocumentImportIssue[] {
  if (!isApiError(error)) {
    return [{ path: "$", message: "Error tecnico no clasificado." }];
  }
  const metadata = error.metadata;
  if (isIssueMetadata(metadata)) {
    return metadata.errors;
  }
  return [{ path: "$", message: error.message }];
}

function isIssueMetadata(
  value: unknown,
): value is { errors: ProjectDocumentImportIssue[] } {
  if (!value || typeof value !== "object" || !("errors" in value)) {
    return false;
  }
  const errors = (value as { errors?: unknown }).errors;
  return (
    Array.isArray(errors) &&
    errors.every((issue) => {
      return Boolean(
        issue &&
        typeof issue === "object" &&
        typeof (issue as { path?: unknown }).path === "string" &&
        typeof (issue as { message?: unknown }).message === "string",
      );
    })
  );
}
