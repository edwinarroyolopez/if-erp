"use client";

import { useEffect, useState } from "react";
import type { ScrumCardRecord, ScrumStatus } from "@/components/scrum/types";
import { SCRUM_STATUS_OPTIONS } from "@/components/scrum/types";
import type { CreateScrumCardInput } from "@/components/scrum/create-scrum-card-modal";
import { scrumDemoCards, scrumDemoProjects } from "@/modules/design-system/data/scrumDemoData";

const STORAGE_KEY = "inflight-design-system-scrum-board";

type StoredScrumState = {
  selectedProjectId: string;
  cards: ScrumCardRecord[];
};

export function useScrumBoardState() {
  const [initialState] = useState(readStoredScrumState);
  const [cards, setCards] = useState<ScrumCardRecord[]>(initialState.cards);
  const [selectedProjectId, setSelectedProjectId] = useState(initialState.selectedProjectId);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    if (!selectedProjectId) {
      return;
    }

    const nextState: StoredScrumState = {
      cards,
      selectedProjectId,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }, [cards, selectedProjectId]);

  const selectedProject = scrumDemoProjects.find((project) => project.id === selectedProjectId) ?? null;
  const projectCards = selectedProject ? cards.filter((card) => card.projectId === selectedProject.id) : [];
  const columns = SCRUM_STATUS_OPTIONS.map((option) => ({
    status: option.value,
    title: option.label,
    cards: projectCards.filter((card) => card.status === option.value),
  }));

  const stats = [
    { label: "Total", value: projectCards.length, hint: "cards visibles" },
    { label: "In Progress", value: projectCards.filter((card) => card.status === "inProgress").length, hint: "en ejecucion" },
    { label: "Review", value: projectCards.filter((card) => card.status === "review").length, hint: "por validar" },
    { label: "Done", value: projectCards.filter((card) => card.status === "done").length, hint: "cerradas" },
  ];

  const createCard = (input: CreateScrumCardInput) => {
    if (!selectedProject) {
      return null;
    }

    const nextCard: ScrumCardRecord = {
      id: createCardId(),
      projectId: selectedProject.id,
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: input.status,
      owner: input.owner,
      estimate: input.estimate,
      createdAt: new Date().toISOString(),
    };

    setCards((current) => [nextCard, ...current]);
    return nextCard;
  };

  const moveCard = (cardId: string, status: ScrumStatus) => {
    const targetCard = cards.find((card) => card.id === cardId && card.projectId === selectedProjectId);
    if (!targetCard || targetCard.status === status) {
      return null;
    }

    const nextCard = { ...targetCard, status };
    setCards((current) => current.map((card) => (card.id === cardId ? nextCard : card)));
    return nextCard;
  };

  return {
    cards,
    columns,
    createCard,
    createModalOpen,
    moveCard,
    openCreateModal: () => setCreateModalOpen(true),
    closeCreateModal: () => setCreateModalOpen(false),
    projectCards,
    projects: scrumDemoProjects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    stats,
  };
}

function createCardId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `scrum-${Date.now()}`;
}

function readStoredScrumState(): StoredScrumState {
  if (typeof window === "undefined") {
    return {
      cards: scrumDemoCards,
      selectedProjectId: scrumDemoProjects[0]?.id ?? "",
    };
  }

  const rawState = window.localStorage.getItem(STORAGE_KEY);
  if (!rawState) {
    return {
      cards: scrumDemoCards,
      selectedProjectId: scrumDemoProjects[0]?.id ?? "",
    };
  }

  try {
    const parsedState = JSON.parse(rawState) as StoredScrumState;

    return {
      cards: Array.isArray(parsedState.cards) && parsedState.cards.length ? parsedState.cards : scrumDemoCards,
      selectedProjectId: scrumDemoProjects.some((project) => project.id === parsedState.selectedProjectId)
        ? parsedState.selectedProjectId
        : scrumDemoProjects[0]?.id ?? "",
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);

    return {
      cards: scrumDemoCards,
      selectedProjectId: scrumDemoProjects[0]?.id ?? "",
    };
  }
}
