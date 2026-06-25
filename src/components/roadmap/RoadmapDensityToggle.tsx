"use client";

import styles from "./roadmap.module.css";
import type { RoadmapDensity } from "./roadmap-layout";

export type { RoadmapDensity };

export function RoadmapDensityToggle({
  density,
  onChange,
}: {
  density: RoadmapDensity;
  onChange(density: RoadmapDensity): void;
}) {
  return (
    <div className={styles.densityToggle} aria-label="Densidad del roadmap">
      <button
        aria-pressed={density === "comfortable"}
        onClick={() => onChange("comfortable")}
        type="button"
      >
        Amplio
      </button>
      <button
        aria-pressed={density === "dense"}
        onClick={() => onChange("dense")}
        type="button"
      >
        Denso
      </button>
    </div>
  );
}
