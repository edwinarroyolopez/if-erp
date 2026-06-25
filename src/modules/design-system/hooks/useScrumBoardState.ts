"use client";

import { useEffect, useState } from "react";
import { buildScrumColumns, createScrumCardRecord, moveScrumCard, normalizeScrumCards } from "@/components/scrum/state";
import type { CreateScrumCardInput } from "@/components/scrum/create-scrum-card-modal";
import type { ScrumCardRecord, ScrumStatus } from "@/components/scrum/types";
import { scrumDemoCards, scrumDemoProjects } from "@/modules/design-system/data/scrumDemoData";

const STORAGE_KEY = "inflight-design-system-scrum-board";

export type ScrumActionResult = {
  ok: boolean;
  title: string;
  text: string;
  tone: "info" | "success" | "warning" | "danger";
  card?: ScrumCardRecord;
};

type StoredScrumState = {
  selectedProjectId: string;
  cards: ScrumCardRecord[];
};

export function useScrumBoardState() {
  const [initialState] = useState(createDefaultScrumState);
  const [cards, setCards] = useState<ScrumCardRecord[]>(initialState.cards);
  const [selectedProjectId, setSelectedProjectId] = useState(initialState.selectedProjectId);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [simulateNextDropError, setSimulateNextDropError] = useState(false);
  const [storedStateLoaded, setStoredStateLoaded] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const storedState = readStoredScrumState();
      setCards(storedState.cards);
      setSelectedProjectId(storedState.selectedProjectId);
      setStoredStateLoaded(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!storedStateLoaded || !selectedProjectId) {
      return;
    }

    const nextState: StoredScrumState = {
      cards,
      selectedProjectId,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }, [cards, selectedProjectId, storedStateLoaded]);

  const selectedProject = scrumDemoProjects.find((project) => project.id === selectedProjectId) ?? null;
  const projectCards = selectedProject ? cards.filter((card) => card.projectId === selectedProject.id).sort((left, right) => left.order - right.order) : [];
  const columns = selectedProject ? buildScrumColumns(cards, selectedProject.id) : [];

  const stats = [
    { label: "Total", value: projectCards.length, hint: "cards visibles" },
    { label: "In Progress", value: projectCards.filter((card) => card.status === "inProgress").length, hint: "en ejecucion" },
    { label: "Review", value: projectCards.filter((card) => card.status === "review").length, hint: "por validar" },
    { label: "Done", value: projectCards.filter((card) => card.status === "done").length, hint: "cerradas" },
  ];

  const createCard = (input: CreateScrumCardInput) => {
    if (!selectedProject) {
      return {
        ok: false,
        title: "Proyecto no disponible",
        text: "Selecciona un proyecto antes de crear la card.",
        tone: "danger",
      } satisfies ScrumActionResult;
    }

    const nextState = createScrumCardRecord({
      cards,
      createdAt: new Date().toISOString(),
      id: createCardId(),
      input,
      projectId: selectedProject.id,
    });

    setCards(nextState.cards);

    return {
      ok: true,
      title: "Card creada",
      text: `${nextState.card.title} fue agregada a ${selectedProject.name}.`,
      tone: "success",
      card: nextState.card,
    } satisfies ScrumActionResult;
  };

  const moveCard = (cardId: string, status: ScrumStatus, toIndex?: number) => {
    if (!selectedProjectId) {
      return {
        ok: false,
        title: "Proyecto no disponible",
        text: "No hay un proyecto activo para mover la card.",
        tone: "danger",
      } satisfies ScrumActionResult;
    }

    const currentCard = cards.find((card) => card.id === cardId && card.projectId === selectedProjectId);
    if (!currentCard) {
      return {
        ok: false,
        title: "Card no encontrada",
        text: "La card ya no esta disponible en este proyecto.",
        tone: "danger",
      } satisfies ScrumActionResult;
    }

    if (simulateNextDropError) {
      setSimulateNextDropError(false);
      return {
        ok: false,
        title: "Drop revertido",
        text: `Se simulo un error de persistencia y ${currentCard.title} volvio a su estado anterior.`,
        tone: "danger",
        card: currentCard,
      } satisfies ScrumActionResult;
    }

    const nextState = moveScrumCard({ cards, cardId, projectId: selectedProjectId, toIndex, toStatus: status });
    if (!nextState) {
      return {
        ok: false,
        title: "Movimiento no aplicado",
        text: "No fue posible resolver el destino de la card.",
        tone: "warning",
      } satisfies ScrumActionResult;
    }

    setCards(nextState.cards);

    return {
      ok: true,
      title: "Card actualizada",
      text: `${nextState.card.title} fue movida dentro del board actual.`,
      tone: "success",
      card: nextState.card,
    } satisfies ScrumActionResult;
  };

  return {
    cards,
    columns,
    createCard,
    createModalOpen,
    closeCreateModal: () => setCreateModalOpen(false),
    moveCard,
    openCreateModal: () => setCreateModalOpen(true),
    projectCards,
    projects: scrumDemoProjects,
    selectedProject,
    selectedProjectId,
    setSimulateNextDropError,
    setSelectedProjectId,
    simulateNextDropError,
    stats,
  };
}

function createCardId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `scrum-${Date.now()}`;
}

function createDefaultScrumState(): StoredScrumState {
  return {
    cards: normalizeScrumCards(scrumDemoCards),
    selectedProjectId: scrumDemoProjects[0]?.id ?? "",
  };
}

function readStoredScrumState(): StoredScrumState {
  if (typeof window === "undefined") {
    return createDefaultScrumState();
  }

  const rawState = window.localStorage.getItem(STORAGE_KEY);
  if (!rawState) {
    return createDefaultScrumState();
  }

  try {
    const parsedState = JSON.parse(rawState) as StoredScrumState;

    return {
      cards: Array.isArray(parsedState.cards) && parsedState.cards.length ? normalizeScrumCards(parsedState.cards) : normalizeScrumCards(scrumDemoCards),
      selectedProjectId: scrumDemoProjects.some((project) => project.id === parsedState.selectedProjectId)
        ? parsedState.selectedProjectId
        : scrumDemoProjects[0]?.id ?? "",
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);

    return createDefaultScrumState();
  }
}
