import styles from "./roadmap.module.css";

export function RoadmapLegend({
  counts,
}: {
  counts: { milestones: number; epics: number; backlogCandidates: number };
}) {
  return (
    <div className={styles.legend} aria-label="Leyenda roadmap">
      <span>{counts.milestones} estaciones</span>
      <span>{counts.epics} epics</span>
      <span>{counts.backlogCandidates} candidatos backlog</span>
    </div>
  );
}
