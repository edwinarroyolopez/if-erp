import type { ProjectBacklogImportPreviewResponse } from "@/services/api/api-contracts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const epics = uniqueEpics(preview.candidates);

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
      {epics.length > 0 ? (
        <div className={styles.epicLegend} aria-label="Epics clasificadas">
          <span className={styles.epicLegendLabel}>Epics</span>
          {epics.map((epic) => (
            <span
              className={styles.epicLegendChip}
              data-epic-tone={epicTone(epic.key)}
              key={epic.key}
              title={epic.title}
            >
              {epic.title}
            </span>
          ))}
        </div>
      ) : null}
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
            data-epic-tone={epicTone(candidate.epicKey)}
            key={candidate.sourceCandidateKey ?? candidate.title}
          >
            <div className={styles.previewCardHeader}>
              <span className={styles.epicPill} title={candidate.epicTitle}>
                {candidate.epicTitle}
              </span>
              <div className={styles.previewCardBadges}>
                <Badge tone={priorityTone(candidate.priority)}>
                  {priorityLabel(candidate.priority)}
                </Badge>
                <span className={styles.estimate}>
                  {formatEstimate(candidate.estimate)}
                </span>
                {candidate.alreadyImported ? (
                  <Badge tone="neutral">Ya importado</Badge>
                ) : null}
              </div>
            </div>
            <div className={styles.previewCardCopy}>
              <strong>{candidate.title}</strong>
              <p>{candidate.description}</p>
            </div>
            <div className={styles.previewCardFacts}>
              <span className={styles.workType}>{formatType(candidate.type)}</span>
              <span className={styles.criteriaPill}>
                <b>{candidate.acceptanceCriteria.length}</b>
                <span>{criteriaLabel(candidate.acceptanceCriteria.length)}</span>
              </span>
            </div>
            <div className={styles.previewCardFooter}>
              <span title={candidate.milestoneTitle}>{candidate.milestoneTitle}</span>
              <span>{sourceLabel(candidate.sourceReferences.length)}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function formatEstimate(estimate: Record<string, unknown>) {
  const value = String(estimate.value ?? "-");
  const unit = String(estimate.unit ?? "").replaceAll("_", " ").toLowerCase();
  if (unit === "t shirt") return value.toUpperCase();
  return unit === "points" ? `${value} pts` : `${value} ${unit}`.trim();
}

function formatType(type: string) {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

function criteriaLabel(count: number) {
  return count === 1 ? "criterio" : "criterios";
}

function sourceLabel(count: number) {
  return `${count} ${count === 1 ? "fuente" : "fuentes"}`;
}

function priorityTone(priority: number) {
  if (priority <= 2) return "danger" as const;
  if (priority <= 6) return "warning" as const;
  return "info" as const;
}

function priorityLabel(priority: number) {
  if (priority <= 2) return "High";
  if (priority <= 6) return "Medium";
  return "Low";
}

function epicTone(epicKey: string) {
  let hash = 0;
  for (const char of epicKey) {
    hash = (hash + char.charCodeAt(0)) % 12;
  }
  return String(hash);
}

function uniqueEpics(
  candidates: ProjectBacklogImportPreviewResponse["candidates"],
) {
  const epics = new Map<string, string>();
  for (const candidate of candidates) {
    epics.set(candidate.epicKey, candidate.epicTitle);
  }
  return Array.from(epics, ([key, title]) => ({ key, title }));
}
