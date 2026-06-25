import styles from "./roadmap.module.css";

export function RoadmapConnectorLayer({
  milestones,
  rowSize,
}: {
  milestones: number;
  rowSize: number;
}) {
  const rows = Math.max(1, Math.ceil(milestones / rowSize));
  return (
    <svg
      aria-hidden
      className={styles.connectorLayer}
      preserveAspectRatio="none"
      viewBox={`0 0 100 ${rows * 34}`}
    >
      {Array.from({ length: rows }).map((_, row) => (
        <path
          d={
            row % 2 === 0
              ? `M 5 ${row * 34 + 17} C 35 ${row * 34 + 5}, 65 ${row * 34 + 29}, 95 ${row * 34 + 17}`
              : `M 95 ${row * 34 + 17} C 65 ${row * 34 + 5}, 35 ${row * 34 + 29}, 5 ${row * 34 + 17}`
          }
          key={row}
        />
      ))}
    </svg>
  );
}
