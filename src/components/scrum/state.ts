import type { CreateScrumCardInput } from "@/components/scrum/create-scrum-card-modal";
import type { ScrumBoardColumn, ScrumCardRecord, ScrumStatus } from "@/components/scrum/types";
import { SCRUM_STATUS_OPTIONS } from "@/components/scrum/types";

type MoveScrumCardInput = {
  cards: ScrumCardRecord[];
  projectId: string;
  cardId: string;
  toStatus: ScrumStatus;
  toIndex?: number;
};

type CreateScrumCardRecordInput = {
  cards: ScrumCardRecord[];
  projectId: string;
  input: CreateScrumCardInput;
  id: string;
  createdAt: string;
};

export function buildScrumColumns(cards: ScrumCardRecord[], projectId: string): ScrumBoardColumn[] {
  const projectCards = getProjectCards(cards, projectId);

  return SCRUM_STATUS_OPTIONS.map((option) => ({
    status: option.value,
    title: option.label,
    description: option.description,
    cards: projectCards.filter((card) => card.status === option.value),
  }));
}

export function createScrumCardRecord({ cards, createdAt, id, input, projectId }: CreateScrumCardRecordInput) {
  const nextCard: ScrumCardRecord = {
    id,
    projectId,
    title: input.title,
    description: input.description,
    status: input.status,
    order: 0,
    priority: input.priority,
    owner: input.owner,
    estimate: input.estimate,
    createdAt,
  };

  const buckets = buildProjectBuckets(cards, projectId);
  buckets[input.status] = [nextCard, ...buckets[input.status]];

  return {
    card: nextCard,
    cards: mergeProjectCards(cards, projectId, normalizeBuckets(projectId, buckets)),
  };
}

export function moveScrumCard({ cardId, cards, projectId, toIndex, toStatus }: MoveScrumCardInput) {
  const buckets = buildProjectBuckets(cards, projectId);
  const targetCard = Object.values(buckets)
    .flat()
    .find((card) => card.id === cardId);

  if (!targetCard) {
    return null;
  }

  buckets[targetCard.status] = buckets[targetCard.status].filter((card) => card.id !== cardId);
  const nextCards = [...buckets[toStatus]];
  const insertionIndex = clampIndex(toIndex, nextCards.length);
  const movedCard: ScrumCardRecord = { ...targetCard, status: toStatus };

  nextCards.splice(insertionIndex, 0, movedCard);
  buckets[toStatus] = nextCards;

  return {
    card: movedCard,
    cards: mergeProjectCards(cards, projectId, normalizeBuckets(projectId, buckets)),
    index: insertionIndex,
  };
}

export function normalizeScrumCards(cards: ScrumCardRecord[]) {
  const projectIds = Array.from(new Set(cards.map((card) => card.projectId)));
  return projectIds.flatMap((projectId) => {
    const buckets = buildProjectBuckets(cards, projectId);
    return normalizeBuckets(projectId, buckets);
  });
}

export function sortScrumCards(cards: ScrumCardRecord[]) {
  return [...cards].sort((left, right) => {
    if (left.order !== right.order) {
      return left.order - right.order;
    }

    return left.createdAt.localeCompare(right.createdAt);
  });
}

function buildProjectBuckets(cards: ScrumCardRecord[], projectId: string) {
  const projectCards = getProjectCards(cards, projectId);

  return SCRUM_STATUS_OPTIONS.reduce<Record<ScrumStatus, ScrumCardRecord[]>>((accumulator, option) => {
    accumulator[option.value] = projectCards.filter((card) => card.status === option.value);
    return accumulator;
  }, {
    backlog: [],
    todo: [],
    inProgress: [],
    review: [],
    blocked: [],
    done: [],
  });
}

function clampIndex(index: number | undefined, length: number) {
  if (typeof index !== "number" || Number.isNaN(index)) {
    return length;
  }

  if (index < 0) {
    return 0;
  }

  if (index > length) {
    return length;
  }

  return index;
}

function getProjectCards(cards: ScrumCardRecord[], projectId: string) {
  return sortScrumCards(cards.filter((card) => card.projectId === projectId).map((card, index) => ({ ...card, order: Number.isFinite(card.order) ? card.order : index })));
}

function mergeProjectCards(allCards: ScrumCardRecord[], projectId: string, projectCards: ScrumCardRecord[]) {
  return [...allCards.filter((card) => card.projectId !== projectId), ...projectCards];
}

function normalizeBuckets(projectId: string, buckets: Record<ScrumStatus, ScrumCardRecord[]>) {
  return SCRUM_STATUS_OPTIONS.flatMap((option) =>
    buckets[option.value].map((card, index) => ({
      ...card,
      projectId,
      status: option.value,
      order: index,
    })),
  );
}
