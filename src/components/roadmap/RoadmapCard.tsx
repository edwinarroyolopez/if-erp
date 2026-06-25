import styles from "./roadmap.module.css";

export function RoadmapCard({ epic }: { epic: Record<string, unknown> }) {
  return (
    <div className={styles.roadmapCard} data-testid="roadmap-card">
      <strong>{typeof epic.title === "string" ? epic.title : "Epic"}</strong>
      <span>
        {typeof epic.expectedOutcome === "string"
          ? epic.expectedOutcome
          : typeof epic.objective === "string"
            ? epic.objective
            : "Outcome pendiente"}
      </span>
    </div>
  );
}
