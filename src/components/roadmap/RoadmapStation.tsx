import { RoadmapCard } from "./RoadmapCard";
import styles from "./roadmap.module.css";

export function RoadmapStation({
  index,
  milestone,
}: {
  index: number;
  milestone: {
    key: string;
    title: string;
    objective: string;
    status: string;
    targetDate: string;
    epics: Record<string, unknown>[];
  };
}) {
  return (
    <article
      className={styles.station}
      data-status={milestone.status}
      data-testid="roadmap-station"
    >
      <div className={styles.stationMarker}>{index + 1}</div>
      <div className={styles.stationBody}>
        <p>{milestone.targetDate || milestone.status}</p>
        <h3>{milestone.title}</h3>
        <span>{milestone.objective}</span>
        <div className={styles.cardStack}>
          {milestone.epics.slice(0, 3).map((epic) => (
            <RoadmapCard epic={epic} key={String(epic.key)} />
          ))}
          {milestone.epics.length > 3 ? (
            <small>+{milestone.epics.length - 3} epics</small>
          ) : null}
        </div>
      </div>
    </article>
  );
}
