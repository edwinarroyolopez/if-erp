"use client";

import { useState } from "react";
import type { ProjectRoadmapVersion } from "@/services/api/api-contracts";
import { RoadmapCanvas } from "./RoadmapCanvas";
import {
  RoadmapDensityToggle,
  type RoadmapDensity,
} from "./RoadmapDensityToggle";
import { RoadmapLegend } from "./RoadmapLegend";
import styles from "./roadmap.module.css";

export function DynamicRoadmap({
  version,
}: {
  version?: ProjectRoadmapVersion;
}) {
  const [density, setDensity] = useState<RoadmapDensity>("comfortable");

  if (!version) {
    return (
      <section className={styles.emptyRoadmap}>
        <p>Roadmap vacio</p>
        <h2>No hay version activa.</h2>
        <span>
          Importa y activa una version desde un snapshot real para renderizar la
          carretera dinamica.
        </span>
      </section>
    );
  }

  return (
    <section className={styles.dynamicRoadmap} aria-label="Roadmap dinamico">
      <header className={styles.roadmapHeader}>
        <div>
          <p>Roadmap activo · {version.versionLabel}</p>
          <h2>{version.title}</h2>
          <span>
            {version.startDate} → {version.endDate}
          </span>
        </div>
        <div className={styles.roadmapControls}>
          <RoadmapDensityToggle density={density} onChange={setDensity} />
        </div>
      </header>
      <RoadmapLegend
        counts={{
          milestones: version.milestones.length,
          epics: version.epics.length,
          backlogCandidates: version.backlogCandidates.length,
        }}
      />
      <RoadmapCanvas density={density} version={version} />
    </section>
  );
}
