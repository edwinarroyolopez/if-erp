import type { ProjectBacklogImportPreviewResponse } from "@/services/api/api-contracts";
import { Button } from "@/components/ui/button";
import { BacklogTraceability } from "./BacklogTraceability";
import styles from "./ProjectBacklogPage.module.css";

export function BacklogPreview({
  onCommit,
  preview,
  committing,
}: {
  preview: ProjectBacklogImportPreviewResponse;
  onCommit(): void;
  committing: boolean;
}) {
  return (
    <section className={styles.preview} aria-label="Preview backlog">
      <header className={styles.sectionHeader}>
        <div>
          <p>Preview desde roadmap activo</p>
          <h3>{preview.summary.willCreate} items por crear</h3>
          <span>
            {preview.summary.candidates} candidatos ·{" "}
            {preview.summary.alreadyImported} ya importados
          </span>
        </div>
        <Button
          disabled={
            preview.errors.length > 0 || preview.summary.willCreate === 0
          }
          loading={committing}
          onClick={onCommit}
          variant="primary"
        >
          Confirmar backlog
        </Button>
      </header>
      {preview.errors.length > 0 ? (
        <div className={styles.issues}>
          {preview.errors.map((issue) => (
            <p key={`${issue.path}-${issue.message}`}>
              <code>{issue.path}</code> {issue.message}
            </p>
          ))}
        </div>
      ) : null}
      {preview.warnings.length > 0 ? (
        <div className={styles.issues}>
          {preview.warnings.map((issue) => (
            <p key={`${issue.path}-${issue.message}`}>
              <code>{issue.path}</code> {issue.message}
            </p>
          ))}
        </div>
      ) : null}
      <div className={styles.previewGrid}>
        {preview.candidates.map((candidate) => (
          <article
            className={styles.previewCard}
            key={candidate.sourceCandidateKey ?? candidate.title}
          >
            <small>
              {candidate.milestoneTitle} · {candidate.epicTitle}
            </small>
            <h4>{candidate.title}</h4>
            <p>
              {candidate.type} · prioridad {candidate.priority} · estimate{" "}
              {formatEstimate(candidate.estimate)}
            </p>
            <span>
              {candidate.acceptanceCriteria.length} acceptance criteria
            </span>
            {candidate.alreadyImported ? <b>Ya importado</b> : null}
            <BacklogTraceability
              item={{
                ...candidate,
                id: "preview",
                organizationId: "preview",
                projectId: "preview",
                version: 1,
                createdBy: "preview",
                updatedBy: "preview",
              }}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

function formatEstimate(estimate: Record<string, unknown>) {
  return `${String(estimate.value ?? "-")} ${String(estimate.unit ?? "")}`.trim();
}
