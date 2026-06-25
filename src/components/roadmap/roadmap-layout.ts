export type RoadmapDensity = "comfortable" | "dense";

export type RoadmapLayoutItem = {
  id: string;
};

export type RoadmapPoint = {
  id: string;
  x: number;
  y: number;
  row: number;
  indexInRow: number;
  direction: 1 | -1;
};

export type RoadmapRect = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
  h: number;
};

export type RoadmapCardPlacement = {
  id: string;
  x: number;
  y: number;
  side: -1 | 0 | 1;
  box: RoadmapRect;
};

export type RoadmapLayout = {
  width: number;
  height: number;
  rows: number;
  perRow: number;
  points: RoadmapPoint[];
  cards: RoadmapCardPlacement[];
  path: string;
};

const CARD_W = 286;
const CARD_H = 148;
const STATION_BLOCK = 132;
const COLLISION_GAP = 14;

export function computeRoadmapLayout({
  density,
  items,
  width,
}: {
  density: RoadmapDensity;
  items: RoadmapLayoutItem[];
  width: number;
}): RoadmapLayout {
  const safeWidth = Number.isFinite(width) ? Math.max(320, width) : 1080;
  const mobile = safeWidth < 680;
  const count = items.length;
  const minWidth = mobile ? safeWidth : density === "dense" ? 980 : 1120;
  const canvasWidth = Math.max(safeWidth, minWidth);
  const sidePad = mobile ? 92 : canvasWidth < 1120 ? 160 : 190;
  const usable = Math.max(1, canvasWidth - sidePad * 2);
  const slot = density === "dense" ? 260 : 318;
  const maxPerRow = mobile ? 1 : 4;
  const minPerRow = count <= 1 ? 1 : mobile ? 1 : 2;
  const perRow = Math.max(
    minPerRow,
    Math.min(maxPerRow, Math.floor(usable / slot) + 1),
  );
  const rows = Math.max(1, Math.ceil(Math.max(count, 1) / perRow));
  const topPad = mobile ? 180 : 230;
  const baseRowPitch = mobile ? 360 : density === "dense" ? 430 : 510;
  const bottomPad = mobile ? 230 : 260;

  let fallback: RoadmapLayout | undefined;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const rowPitch = baseRowPitch + attempt * (mobile ? 90 : 140);
    const height = Math.max(
      420,
      topPad + (rows - 1) * rowPitch + bottomPad + attempt * (mobile ? 90 : 140),
    );
    const points = buildPoints({
      canvasWidth,
      count,
      density,
      items,
      mobile,
      perRow,
      rowPitch,
      sidePad,
      topPad,
      usable,
    });
    const placement = placeCards(points, {
      density,
      height,
      mobile,
      width: canvasWidth,
    });
    const layout = {
      width: canvasWidth,
      height,
      rows,
      perRow,
      points,
      cards: placement.cards,
      path: buildCatmullRomPath(points),
    };
    fallback = layout;
    if (!placement.hasCollision) return layout;
  }

  return fallback ?? {
    width: canvasWidth,
    height: 420,
    rows,
    perRow,
    points: [],
    cards: [],
    path: "",
  };
}

export function buildCatmullRomPath(points: RoadmapPoint[]) {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0];
    return `M ${format(p.x - 76)} ${format(p.y)} C ${format(p.x - 38)} ${format(p.y - 26)}, ${format(p.x + 38)} ${format(p.y + 26)}, ${format(p.x + 76)} ${format(p.y)}`;
  }
  let d = `M ${format(points[0].x)} ${format(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const tension = 0.72;
    const cp1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const cp1y = p1.y + ((p2.y - p0.y) / 6) * tension;
    const cp2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const cp2y = p2.y - ((p3.y - p1.y) / 6) * tension;
    d += ` C ${format(cp1x)} ${format(cp1y)}, ${format(cp2x)} ${format(cp2y)}, ${format(p2.x)} ${format(p2.y)}`;
  }
  return d;
}

export function buildConnectorPath(
  point: RoadmapPoint,
  card: RoadmapCardPlacement,
) {
  const target = connectorTarget(card, point);
  if (card.side === 0) {
    const dir = card.x > point.x ? 1 : -1;
    return `M ${format(point.x + dir * 48)} ${format(point.y)} C ${format(point.x + dir * 90)} ${format(point.y)}, ${format(target.x - dir * 90)} ${format(target.y)}, ${format(target.x)} ${format(target.y)}`;
  }
  return `M ${format(point.x)} ${format(point.y + card.side * 50)} C ${format(point.x)} ${format(point.y + card.side * 94)}, ${format(target.x)} ${format(target.y - card.side * 62)}, ${format(target.x)} ${format(target.y)}`;
}

function getCandidateCardPositions(
  point: RoadmapPoint,
  options: { density: RoadmapDensity; mobile: boolean },
) {
  const candidates: { x: number; y: number; side: -1 | 0 | 1; rank: number }[] = [];
  if (options.mobile) {
    const side = point.row % 2 === 0 ? 1 : -1;
    [148, 220, 292, 364, 436, 508].forEach((distance, distanceIndex) => {
      [side * 88, -side * 88, 0].forEach((xOffset, offsetIndex) => {
        candidates.push({
          x: point.x + xOffset,
          y: point.y + distance,
          side: 1,
          rank: distanceIndex * 3 + offsetIndex,
        });
      });
    });
    return dedupeCandidates(candidates);
  }

  const preferredSide = (point.indexInRow + point.row) % 2 === 0 ? -1 : 1;
  const yDist = options.density === "dense" ? 150 : 174;
  const far = options.density === "dense" ? 204 : 232;
  [preferredSide, -preferredSide].forEach((side, sideIndex) => {
    [yDist, far, far + 86, far + 172, far + 258, far + 344].forEach(
      (distance, distanceIndex) => {
        [0, 64 * point.direction, -64 * point.direction, 128 * point.direction, -128 * point.direction].forEach(
          (xOffset, offsetIndex) => {
            candidates.push({
              x: point.x + xOffset,
              y: point.y + side * distance,
              side: side as -1 | 1,
              rank: sideIndex * 40 + distanceIndex * 5 + offsetIndex,
            });
          },
        );
      },
    );
  });
  [252, 340, 428, 516].forEach((distance, distanceIndex) => {
    [-1, 1].forEach((side, sideIndex) => {
      [0, 78, -78, 156, -156].forEach((yOffset, offsetIndex) => {
        candidates.push({
          x: point.x + side * distance,
          y: point.y + yOffset,
          side: 0,
          rank: 90 + distanceIndex * 10 + sideIndex * 5 + offsetIndex,
        });
      });
    });
  });
  return dedupeCandidates(candidates);
}

function chooseBestCardPosition(
  point: RoadmapPoint,
  layout: {
    density: RoadmapDensity;
    height: number;
    mobile: boolean;
    width: number;
  },
  placed: RoadmapRect[],
  blocked: RoadmapRect[],
) {
  let best:
    | (RoadmapCardPlacement & { collision: number; score: number })
    | undefined;
  let bestClear:
    | (RoadmapCardPlacement & { collision: number; score: number })
    | undefined;
  for (const candidate of getCandidateCardPositions(point, layout)) {
    const x = clamp(candidate.x, CARD_W / 2 + 22, layout.width - CARD_W / 2 - 22);
    const y = clamp(candidate.y, CARD_H / 2 + 22, layout.height - CARD_H / 2 - 22);
    const box = rectFromCenter(x, y);
    const cardOverlap = totalOverlap(box, placed, COLLISION_GAP);
    const stationOverlap = totalOverlap(box, blocked, COLLISION_GAP);
    const collision = cardOverlap + stationOverlap;
    const score =
      collision * 1000 +
      calculateBoundaryPenalty(box, layout) +
      Math.hypot(x - point.x, y - point.y) * 0.2 +
      candidate.rank * 12;
    const scored = {
      id: point.id,
      x,
      y,
      side: candidate.side,
      box,
      score,
      collision,
    };
    if (!best || scored.score < best.score) best = scored;
    if (collision === 0 && (!bestClear || scored.score < bestClear.score)) {
      bestClear = scored;
    }
  }

  if (bestClear) {
    return {
      card: {
        id: bestClear.id,
        x: bestClear.x,
        y: bestClear.y,
        side: bestClear.side,
        box: bestClear.box,
      },
      hasCollision: false,
    };
  }

  if (!best) {
    return { card: {
      id: point.id,
      x: point.x,
      y: point.y,
      side: 1 as const,
      box: rectFromCenter(point.x, point.y),
    }, hasCollision: true };
  }

  return {
    card: { id: best.id, x: best.x, y: best.y, side: best.side, box: best.box },
    hasCollision: best.collision > 0,
  };
}

function buildPoints({
  canvasWidth,
  count,
  density,
  items,
  mobile,
  perRow,
  rowPitch,
  sidePad,
  topPad,
  usable,
}: {
  canvasWidth: number;
  count: number;
  density: RoadmapDensity;
  items: RoadmapLayoutItem[];
  mobile: boolean;
  perRow: number;
  rowPitch: number;
  sidePad: number;
  topPad: number;
  usable: number;
}) {
  const points: RoadmapPoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / perRow);
    const indexInRow = i % perRow;
    const itemsInRow = Math.min(perRow, count - row * perRow);
    const direction = row % 2 === 0 ? 1 : -1;
    const divisor = Math.max(itemsInRow - 1, 1);
    const localProgress = itemsInRow === 1 ? 0.5 : indexInRow / divisor;
    const naturalX = sidePad + usable * localProgress;
    const x = mobile ? canvasWidth / 2 : direction === 1 ? naturalX : canvasWidth - naturalX;
    const wave = mobile
      ? 0
      : Math.sin(localProgress * Math.PI * 2 - Math.PI / 2) *
        (density === "dense" ? 22 : 32);
    const y = topPad + row * rowPitch + wave;
    points.push({ id: items[i].id, x, y, row, indexInRow, direction });
  }
  return points;
}

function placeCards(
  points: RoadmapPoint[],
  layout: {
    density: RoadmapDensity;
    height: number;
    mobile: boolean;
    width: number;
  },
) {
  const blocked = points.map((point) =>
    rectFromCenter(point.x, point.y, STATION_BLOCK, STATION_BLOCK),
  );
  const placed: RoadmapRect[] = [];
  const cards: RoadmapCardPlacement[] = [];
  let hasCollision = false;
  for (const point of points) {
    const placement = chooseBestCardPosition(point, layout, placed, blocked);
    hasCollision ||= placement.hasCollision;
    placed.push(placement.card.box);
    cards.push({ ...placement.card, id: point.id });
  }
  return { cards, hasCollision };
}

function dedupeCandidates(
  candidates: { x: number; y: number; side: -1 | 0 | 1; rank: number }[],
) {
  const seen = new Set<string>();
  return candidates.filter((candidate) => {
    const key = `${Math.round(candidate.x)}:${Math.round(candidate.y)}:${candidate.side}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function calculateOverlapArea(a: RoadmapRect, b: RoadmapRect, gap = 16) {
  const x = Math.max(
    0,
    Math.min(a.x2 + gap, b.x2) - Math.max(a.x1 - gap, b.x1),
  );
  const y = Math.max(
    0,
    Math.min(a.y2 + gap, b.y2) - Math.max(a.y1 - gap, b.y1),
  );
  return x * y;
}

function totalOverlap(box: RoadmapRect, others: RoadmapRect[], gap: number) {
  return others.reduce(
    (sum, other) => sum + calculateOverlapArea(box, other, gap),
    0,
  );
}

function calculateBoundaryPenalty(
  box: RoadmapRect,
  layout: { height: number; width: number },
) {
  let penalty = 0;
  if (box.x1 < 18) penalty += (18 - box.x1) * 80;
  if (box.x2 > layout.width - 18) penalty += (box.x2 - (layout.width - 18)) * 80;
  if (box.y1 < 18) penalty += (18 - box.y1) * 80;
  if (box.y2 > layout.height - 18) penalty += (box.y2 - (layout.height - 18)) * 80;
  return penalty;
}

function connectorTarget(card: RoadmapCardPlacement, point: RoadmapPoint) {
  if (card.side === 0) {
    const dir = card.x > point.x ? -1 : 1;
    return { x: card.x + (dir * CARD_W) / 2, y: card.y };
  }
  return { x: card.x, y: card.y - (card.side * CARD_H) / 2 };
}

function rectFromCenter(x: number, y: number, w = CARD_W, h = CARD_H) {
  return { x1: x - w / 2, y1: y - h / 2, x2: x + w / 2, y2: y + h / 2, w, h };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function format(value: number) {
  return Number.isFinite(value) ? value.toFixed(1) : "0.0";
}
