import type { RoadmapCardPlacement } from "./roadmap-layout";
import type { RoadmapMilestoneView } from "./RoadmapCanvas";
import styles from "./roadmap.module.css";

export function RoadmapStation({
  index,
  milestone,
  placement,
}: {
  index: number;
  milestone: RoadmapMilestoneView;
  placement: RoadmapCardPlacement;
}) {
  return (
    <article
      className={styles.station}
      data-status={milestone.status}
      data-testid="roadmap-station"
      style={{ left: placement.x, top: placement.y, "--tone": milestone.tone } as React.CSSProperties}
    >
      <div className={styles.stationBody}>
        <p>
          <span className={styles.legendDot} />
          Hito {index + 1}
        </p>
        <div className={styles.stationTitleRow}>
          <h3>{milestone.title}</h3>
          <small>{index + 1}</small>
        </div>
        <span>{milestone.objective}</span>
        <div className={styles.stationMeta}>
          <time>{milestone.targetDate || milestone.status}</time>
          <small>
            {milestone.epics.length} epic{milestone.epics.length === 1 ? "" : "s"}
          </small>
        </div>
      </div>
    </article>
  );
}
