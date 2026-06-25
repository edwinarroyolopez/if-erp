import type { ProjectRoadmapVersion } from "@/services/api/api-contracts";
import type { RoadmapDensity } from "./RoadmapDensityToggle";
import { RoadmapConnectorLayer } from "./RoadmapConnectorLayer";
import { RoadmapStation } from "./RoadmapStation";
import styles from "./roadmap.module.css";

export function RoadmapCanvas({
  density,
  version,
}: {
  density: RoadmapDensity;
  version: ProjectRoadmapVersion;
}) {
  const milestones = version.milestones
    .map((milestone, index) => ({
      key: stringField(milestone.key, `milestone-${index}`),
      title: stringField(milestone.title, "Milestone"),
      objective: stringField(milestone.objective, "Objetivo pendiente"),
      status: stringField(milestone.status, "PLANNED"),
      targetDate: stringField(milestone.targetDate, ""),
      order: numberField(milestone.order, index),
      epics: version.epics.filter(
        (epic) =>
          stringField(epic.milestoneKey, "") === stringField(milestone.key, ""),
      ),
    }))
    .sort((left, right) => left.order - right.order);
  const rowSize = density === "dense" ? 4 : 3;

  return (
    <div
      className={`${styles.canvas} ${styles[density]}`}
      data-testid="roadmap-canvas"
    >
      <RoadmapConnectorLayer milestones={milestones.length} rowSize={rowSize} />
      <div
        className={styles.stationGrid}
        data-testid="roadmap-station-grid"
        style={{ gridTemplateColumns: `repeat(${rowSize}, minmax(0, 1fr))` }}
      >
        {milestones.map((milestone, index) => (
          <RoadmapStation
            index={index}
            key={milestone.key}
            milestone={milestone}
          />
        ))}
      </div>
    </div>
  );
}

function stringField(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function numberField(value: unknown, fallback: number) {
  return typeof value === "number" ? value : fallback;
}
