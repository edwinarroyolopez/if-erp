"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectRoadmapVersion } from "@/services/api/api-contracts";
import {
  buildConnectorPath,
  computeRoadmapLayout,
  type RoadmapDensity,
} from "./roadmap-layout";
import { RoadmapStation } from "./RoadmapStation";
import styles from "./roadmap.module.css";

const zoomLevels = [0.48, 0.56, 0.64, 0.72, 0.84, 0.96, 1.08] as const;

type RoadmapMilestoneView = {
  id: string;
  key: string;
  title: string;
  objective: string;
  status: string;
  targetDate: string;
  order: number;
  epics: Record<string, unknown>[];
  tone: string;
};

export function RoadmapCanvas({
  density,
  version,
}: {
  density: RoadmapDensity;
  version: ProjectRoadmapVersion;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const [viewport, setViewport] = useState({ height: 720, width: 1080 });
  const [zoomOverride, setZoomOverride] = useState<number | null>(null);

  useEffect(() => {
    const node = shellRef.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      setViewport({
        height: Math.min(860, Math.max(640, window.innerHeight - rect.top - 24)),
        width: Math.max(320, node.clientWidth),
      });
    };
    update();
    const observer = new ResizeObserver(() => {
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(update);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  const milestones = version.milestones
    .map((milestone, index) => {
      const key = stringField(milestone.key, `milestone-${index}`);
      const status = stringField(milestone.status, "PLANNED");
      return {
        id: key,
        key,
        title: stringField(milestone.title, "Milestone"),
        objective: stringField(milestone.objective, "Objetivo pendiente"),
        status,
        targetDate: stringField(milestone.targetDate, ""),
        order: numberField(milestone.order, index),
        epics: version.epics.filter(
          (epic) => stringField(epic.milestoneKey, "") === key,
        ),
        tone: statusTone(status, index),
      };
    })
    .sort((left, right) => left.order - right.order);
  const layout = computeRoadmapLayout({
    density,
    items: milestones,
    width: viewport.width,
  });
  const fitZoom = getFitZoom(layout, viewport);
  const zoom = zoomOverride ?? fitZoom;
  const zoomIndex = closestZoomIndex(zoom);
  const milestoneByKey = new Map(
    milestones.map((milestone) => [milestone.key, milestone]),
  );

  function reduceZoom() {
    setZoomOverride(zoomLevels[Math.max(0, zoomIndex - 1)]);
  }

  function increaseZoom() {
    setZoomOverride(zoomLevels[Math.min(zoomLevels.length - 1, zoomIndex + 1)]);
  }

  return (
    <div
      className={`${styles.canvasShell} ${styles[density]}`}
      data-testid="roadmap-canvas"
      ref={shellRef}
    >
      <div className={styles.zoomControls} aria-label="Zoom del roadmap">
        <button
          aria-label="Reducir tamaño del roadmap"
          disabled={zoomIndex === 0}
          onClick={reduceZoom}
          type="button"
        >
          -
        </button>
        <span aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button
          aria-label="Aumentar tamaño del roadmap"
          disabled={zoomIndex === zoomLevels.length - 1}
          onClick={increaseZoom}
          type="button"
        >
          +
        </button>
      </div>
      <div
        className={styles.canvasViewport}
        style={{ height: layout.height * zoom, width: layout.width * zoom }}
      >
        <div
          className={styles.canvas}
          data-testid="roadmap-station-grid"
          style={{
            height: layout.height,
            transform: `scale(${zoom})`,
            width: layout.width,
          }}
        >
          <svg
            aria-hidden="true"
            className={styles.roadSvg}
            viewBox={`0 0 ${layout.width} ${layout.height}`}
          >
            <defs>
              <linearGradient
                id="projectRoadGradient"
                x1="0%"
                x2="100%"
                y1="0%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#0e2d65" />
                <stop offset="48%" stopColor="#1594ff" />
                <stop offset="100%" stopColor="#51c0ff" />
              </linearGradient>
            </defs>
            <path className={`${styles.roadPath} ${styles.roadGlow}`} d={layout.path} />
            <path className={`${styles.roadPath} ${styles.roadShadow}`} d={layout.path} />
            <path className={`${styles.roadPath} ${styles.roadBorder}`} d={layout.path} />
            <path className={`${styles.roadPath} ${styles.roadMain}`} d={layout.path} />
            <path className={`${styles.roadPath} ${styles.roadHighlight}`} d={layout.path} />
            <path className={`${styles.roadPath} ${styles.roadLane}`} d={layout.path} />
            {layout.cards.map((card) => {
              const point = layout.points.find((candidate) => candidate.id === card.id);
              const milestone = milestoneByKey.get(card.id);
              if (!point || !milestone) return null;
              return (
                <g key={card.id}>
                  <path
                    className={styles.cardConnector}
                    d={buildConnectorPath(point, card)}
                    stroke={milestone.tone}
                  />
                  <circle
                    className={styles.connectorDot}
                    cx={card.x}
                    cy={card.y}
                    fill={milestone.tone}
                    r="5"
                  />
                </g>
              );
            })}
          </svg>
          {layout.points.map((point, index) => {
            const milestone = milestoneByKey.get(point.id);
            if (!milestone) return null;
            return (
              <button
                aria-label={`Estacion ${index + 1}: ${milestone.title}`}
                className={styles.stationMarker}
                data-roadmap-marker
                key={milestone.key}
                style={{
                  left: point.x,
                  top: point.y,
                  "--tone": milestone.tone,
                } as React.CSSProperties}
                type="button"
              >
                <span>{index + 1}</span>
              </button>
            );
          })}
          {layout.cards.map((card, index) => {
            const milestone = milestoneByKey.get(card.id);
            if (!milestone) return null;
            return (
              <RoadmapStation
                index={index}
                key={milestone.key}
                milestone={milestone}
                placement={card}
              />
            );
          })}
        </div>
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

function statusTone(status: string, index: number) {
  const palette = [
    "#45bdf5",
    "#58d7b5",
    "#e4bd61",
    "#ff7f9b",
    "#b58cff",
    "#52d7e8",
    "#a7d96b",
    "#f39b63",
  ];
  const map: Record<string, string> = {
    ACTIVE: "#45bdf5",
    BLOCKED: "#ff7f91",
    CANCELLED: "#8fa1b8",
    DONE: "#65dfb2",
  };
  return map[status] ?? palette[index % palette.length];
}

function getFitZoom(
  layout: { height: number; width: number },
  viewport: { height: number; width: number },
) {
  const availableWidth = Math.max(320, viewport.width - 32);
  const availableHeight = Math.max(420, viewport.height - 24);
  const rawZoom = Math.min(
    availableWidth / Math.max(layout.width, 1),
    availableHeight / Math.max(layout.height, 1),
  );
  return clamp(rawZoom, zoomLevels[0], 1);
}

function closestZoomIndex(zoom: number) {
  return zoomLevels.reduce((bestIndex, level, index) => {
    const bestDistance = Math.abs(zoomLevels[bestIndex] - zoom);
    const distance = Math.abs(level - zoom);
    return distance < bestDistance ? index : bestIndex;
  }, 0);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export type { RoadmapMilestoneView };
