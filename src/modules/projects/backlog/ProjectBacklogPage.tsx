"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { isApiError } from "@/services/api/api-error";
import type {
  ProjectBacklogImportPreviewResponse,
  ProjectBacklogItem,
} from "@/services/api/api-contracts";
import {
  useArchiveProjectBacklogItem,
  useCommitBacklogImportFromRoadmap,
  usePreviewBacklogImportFromRoadmap,
  useProject,
  useProjectBacklog,
  useReorderProjectBacklogItems,
  useUpdateProjectBacklogItem,
} from "../projects.hooks";
import { BacklogFilters, type BacklogFiltersValue } from "./BacklogFilters";
import { BacklogImportPanel } from "./BacklogImportPanel";
import { BacklogList } from "./BacklogList";
import styles from "./ProjectBacklogPage.module.css";

export function ProjectBacklogPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const backlogQuery = useProjectBacklog(projectId, true);
  const previewMutation = usePreviewBacklogImportFromRoadmap(projectId);
  const commitMutation = useCommitBacklogImportFromRoadmap(projectId);
  const updateMutation = useUpdateProjectBacklogItem(projectId);
  const reorderMutation = useReorderProjectBacklogItems(projectId);
  const archiveMutation = useArchiveProjectBacklogItem(projectId);
  const [preview, setPreview] =
    useState<ProjectBacklogImportPreviewResponse | null>(null);
  const [filters, setFilters] = useState<BacklogFiltersValue>({
    status: "ALL",
    type: "ALL",
  });
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger" | "info";
    title: string;
    description?: string;
  } | null>(null);

  if (projectQuery.isPending || backlogQuery.isPending) {
    return (
      <DataPageState
        description="Cargando backlog real."
        kind="loading"
        title="Backlog"
      />
    );
  }
  if (isForbidden(projectQuery.error) || isForbidden(backlogQuery.error)) {
    return (
      <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura del backlog de este proyecto." />
    );
  }
  if (
    projectQuery.isError ||
    backlogQuery.isError ||
    !projectQuery.data ||
    !backlogQuery.data
  ) {
    return (
      <DataPageState
        description="No pudimos cargar backlog."
        kind="error"
        title="Backlog"
      />
    );
  }

  const activeRoadmap = backlogQuery.data.activeRoadmap;
  const items = backlogQuery.data.items;
  const filteredItems = items.filter(
    (item) =>
      (filters.status === "ALL" || item.status === filters.status) &&
      (filters.type === "ALL" || item.type === filters.type),
  );

  function previewImport() {
    previewMutation.mutate(undefined, {
      onSuccess: (response) => {
        setPreview(response);
        setFeedback({
          tone: "success",
          title: "Preview backlog listo",
          description: "No se escribio backlog oficial.",
        });
      },
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo preparar preview backlog.")),
    });
  }

  function commitImport() {
    if (!preview) return;
    commitMutation.mutate(preview.previewToken, {
      onSuccess: (response) => {
        setPreview(null);
        setFeedback({
          tone: "success",
          title: "Backlog importado",
          description: `${response.summary.created} creados, ${response.summary.skipped} omitidos.`,
        });
      },
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo confirmar backlog.")),
    });
  }

  function updateItem(
    item: ProjectBacklogItem,
    payload: Record<string, unknown>,
  ) {
    updateMutation.mutate(
      { itemId: item.id, payload: payload as never },
      {
        onSuccess: () =>
          setFeedback({ tone: "success", title: "Backlog actualizado" }),
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo actualizar item.")),
      },
    );
  }

  function archiveItem(item: ProjectBacklogItem) {
    archiveMutation.mutate(item, {
      onSuccess: () =>
        setFeedback({ tone: "success", title: "Item archivado" }),
      onError: (error) =>
        setFeedback(toFeedback(error, "No se pudo archivar item.")),
    });
  }

  function moveItem(item: ProjectBacklogItem, direction: -1 | 1) {
    const ordered = [...items].sort((left, right) => left.order - right.order);
    const index = ordered.findIndex((candidate) => candidate.id === item.id);
    const swapIndex = index + direction;
    if (index < 0 || swapIndex < 0 || swapIndex >= ordered.length) return;
    const next = [...ordered];
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
    reorderMutation.mutate(
      next.map((candidate, order) => ({
        id: candidate.id,
        order,
        expectedVersion: candidate.version,
      })),
      {
        onSuccess: () =>
          setFeedback({ tone: "success", title: "Backlog reordenado" }),
        onError: (error) =>
          setFeedback(toFeedback(error, "No se pudo reordenar backlog.")),
      },
    );
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p>Project OS · Backlog</p>
          <h1>Backlog · {projectQuery.data.key}</h1>
          <span>
            Items oficiales nacen desde roadmap activo por accion explicita.
            Scrum queda para Loop 8.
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

      {!activeRoadmap ? (
        <Card>
          <CardHeader
            title="Roadmap activo requerido"
            description="Activa una version de roadmap antes de convertir candidatos a backlog oficial."
          />
          <CardBody>
            <div className={styles.emptyState}>
              <p>No hay roadmap activo para importar backlog.</p>
              <Button
                onClick={() => router.push(`/projects/${projectId}/roadmap`)}
                variant="primary"
              >
                Ir a Roadmap
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <BacklogImportPanel
          activeRoadmapTitle={
            activeRoadmap.activeVersion?.title ?? activeRoadmap.title
          }
          committing={commitMutation.isPending}
          disabled={!activeRoadmap}
          onCommit={commitImport}
          onPreview={previewImport}
          preview={preview}
          previewing={previewMutation.isPending}
        />
      )}

      <Card>
        <CardHeader
          title="Backlog oficial"
          description="Agrupado por milestone y epic, con trazabilidad a roadmap, snapshot y source references."
          action={<BacklogFilters filters={filters} onChange={setFilters} />}
        />
        <CardBody>
          {items.length === 0 ? (
            <p className={styles.emptyText}>
              Aun no hay backlog persistido. Ejecuta preview y commit desde
              roadmap activo.
            </p>
          ) : null}
          <BacklogList
            items={filteredItems}
            onArchive={archiveItem}
            onMoveDown={(item) => moveItem(item, 1)}
            onMoveUp={(item) => moveItem(item, -1)}
            onUpdate={updateItem}
          />
        </CardBody>
      </Card>
    </div>
  );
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
