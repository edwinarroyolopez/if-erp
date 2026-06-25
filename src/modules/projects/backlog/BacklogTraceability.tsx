import type { ProjectBacklogItem } from "@/services/api/api-contracts";
import styles from "./ProjectBacklogPage.module.css";

export function BacklogTraceability({ item }: { item: ProjectBacklogItem }) {
  return (
    <dl
      className={styles.traceability}
      aria-label={`Trazabilidad ${item.title}`}
    >
      <div>
        <dt>Roadmap version</dt>
        <dd>
          {stringTrace(item.traceability.roadmapVersionLabel) ||
            item.roadmapVersionId}
        </dd>
      </div>
      <div>
        <dt>Milestone</dt>
        <dd>{item.milestoneTitle}</dd>
      </div>
      <div>
        <dt>Epic</dt>
        <dd>{item.epicTitle}</dd>
      </div>
      <div>
        <dt>Snapshot</dt>
        <dd>
          {stringTrace(item.traceability.snapshotKey) ||
            stringTrace(item.traceability.snapshotId)}
        </dd>
      </div>
      <div>
        <dt>Source refs</dt>
        <dd>{item.sourceReferences.length}</dd>
      </div>
    </dl>
  );
}

function stringTrace(value: unknown) {
  return typeof value === "string" ? value : "";
}
