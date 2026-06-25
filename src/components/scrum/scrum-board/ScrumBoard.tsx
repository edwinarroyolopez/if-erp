"use client";

import type { KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { closestCorners, DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { parseScrumColumnDropId } from "@/components/scrum/dnd";
import { ScrumCard } from "@/components/scrum/scrum-card";
import { ScrumColumn } from "@/components/scrum/scrum-column";
import type { ScrumActionResult } from "@/modules/design-system/hooks/useScrumBoardState";
import type { ScrumBoardColumn, ScrumCardRecord, ScrumStatus, ScrumStatusOption } from "@/components/scrum/types";
import styles from "./ScrumBoard.module.css";

type ScrumBoardProps = {
  columns: ScrumBoardColumn[];
  onMoveCard: (cardId: string, status: ScrumStatus, index?: number) => ScrumActionResult;
  onAction: (result: ScrumActionResult) => void;
  onViewCard?: (card: ScrumCardRecord) => void;
  statusOptions?: ScrumStatusOption[];
};

type KeyboardPreview = { cardId: string; status: ScrumStatus; index: number };

export function ScrumBoard({ columns, onAction, onMoveCard, onViewCard, statusOptions }: ScrumBoardProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [focusTick, setFocusTick] = useState(0);
  const [keyboardPreview, setKeyboardPreview] = useState<KeyboardPreview | null>(null);
  const pendingFocusCardIdRef = useRef<string | null>(null);
  const activeCard = activeCardId ? findCard(columns, activeCardId) : null;
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!pendingFocusCardIdRef.current) {
      return;
    }

    const nextHandle = document.querySelector<HTMLElement>(`[data-scrum-handle="${pendingFocusCardIdRef.current}"]`);
    nextHandle?.focus();
    pendingFocusCardIdRef.current = null;
  }, [columns, focusTick]);

  const handleStatusChange = (cardId: string, status: ScrumStatus) => {
    const result = onMoveCard(cardId, status);
    onAction(result);
    setAnnouncement(result.text);
    pendingFocusCardIdRef.current = cardId;
    setFocusTick((current) => current + 1);
  };

  const handleHandleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, card: ScrumCardRecord) => {
    const currentLocation = locateCard(columns, card.id);
    if (!currentLocation) {
      return;
    }

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (keyboardPreview?.cardId === card.id) {
        const result = onMoveCard(card.id, keyboardPreview.status, keyboardPreview.index);
        onAction(result);
        setAnnouncement(result.text);
        setKeyboardPreview(null);
        pendingFocusCardIdRef.current = card.id;
        setFocusTick((current) => current + 1);
        return;
      }

      setKeyboardPreview({ cardId: card.id, index: currentLocation.index, status: currentLocation.status });
      setAnnouncement(`Tomaste ${card.title}. Usa flechas para moverla y espacio para soltar.`);
      return;
    }

    if (keyboardPreview?.cardId !== card.id) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setKeyboardPreview(null);
      const result = {
        ok: false,
        title: "Movimiento cancelado",
        text: `${card.title} regreso a su posicion anterior.`,
        tone: "info",
        card,
      } satisfies ScrumActionResult;
      onAction(result);
      setAnnouncement(result.text);
      return;
    }

    const nextPreview = resolveKeyboardPreview(columns, keyboardPreview, event.key);
    if (!nextPreview) {
      return;
    }

    event.preventDefault();
    setKeyboardPreview(nextPreview);
    const destination = columns.find((column) => column.status === nextPreview.status);
    setAnnouncement(`${card.title} apunta a ${destination?.title ?? nextPreview.status}, posicion ${nextPreview.index + 1}.`);
  };

  return (
    <>
      <div aria-live="polite" className={styles.visuallyHidden} role="status">
        {announcement}
      </div>
      <DndContext
        collisionDetection={closestCorners}
        onDragCancel={() => {
          if (!activeCard) {
            return;
          }

          const result = {
            ok: false,
            title: "Movimiento cancelado",
            text: `${activeCard.title} regreso a su posicion anterior.`,
            tone: "info",
            card: activeCard,
          } satisfies ScrumActionResult;
          onAction(result);
          setAnnouncement(result.text);
          pendingFocusCardIdRef.current = activeCard.id;
          setFocusTick((current) => current + 1);
          setActiveCardId(null);
          setOverId(null);
        }}
        onDragEnd={(event) => {
          if (!activeCard) {
            return;
          }

          const target = resolveDropTarget(columns, event.over?.id ? String(event.over.id) : null);
          if (!target) {
            const result = {
              ok: false,
              title: "Drop invalido",
              text: `${activeCard.title} no encontro un destino valido y conserva su posicion.`,
              tone: "warning",
              card: activeCard,
            } satisfies ScrumActionResult;
            onAction(result);
            setAnnouncement(result.text);
            pendingFocusCardIdRef.current = activeCard.id;
            setFocusTick((current) => current + 1);
            setActiveCardId(null);
            setOverId(null);
            return;
          }

          const source = locateCard(columns, activeCard.id);
          if (source && source.status === target.status && source.index === target.index) {
            pendingFocusCardIdRef.current = activeCard.id;
            setFocusTick((current) => current + 1);
            setActiveCardId(null);
            setOverId(null);
            return;
          }

          const result = onMoveCard(activeCard.id, target.status, target.index);
          onAction(result);
          setAnnouncement(result.text);
          pendingFocusCardIdRef.current = activeCard.id;
          setFocusTick((current) => current + 1);
          setActiveCardId(null);
          setOverId(null);
        }}
        onDragOver={(event) => setOverId(event.over?.id ? String(event.over.id) : null)}
        onDragStart={(event) => {
          const card = findCard(columns, String(event.active.id));
          if (!card) {
            return;
          }

          setActiveCardId(card.id);
          setOverId(card.id);
          setAnnouncement(`Moviendo ${card.title}. Suelta sobre una columna o entre cards para reordenar.`);
        }}
        sensors={sensors}
      >
        <div className={styles.board}>
          {columns.map((column) => (
            <ScrumColumn
              activeTarget={resolveActiveTarget(column.status, columns, keyboardPreview, overId)}
              cards={column.cards}
              description={column.description}
              keyboardPreview={keyboardPreview}
              key={column.status}
              onHandleKeyDown={handleHandleKeyDown}
              onStatusChange={handleStatusChange}
              onViewCard={onViewCard}
              status={column.status}
              statusOptions={statusOptions ?? columns.map((columnOption) => ({
                description: columnOption.description,
                label: columnOption.title,
                value: columnOption.status,
              }))}
              title={column.title}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={prefersReducedMotion ? null : undefined}>
          {activeCard ? <ScrumCard card={activeCard} dragging overlay onStatusChange={() => undefined} selected statusOptions={statusOptions} /> : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}

function findCard(columns: ScrumBoardColumn[], cardId: string) {
  return columns.flatMap((column) => column.cards).find((card) => card.id === cardId) ?? null;
}

function locateCard(columns: ScrumBoardColumn[], cardId: string) {
  for (const column of columns) {
    const index = column.cards.findIndex((card) => card.id === cardId);
    if (index >= 0) {
      return { index, status: column.status };
    }
  }

  return null;
}

function resolveActiveTarget(status: ScrumStatus, columns: ScrumBoardColumn[], keyboardPreview: KeyboardPreview | null, overId: string | null) {
  if (keyboardPreview?.status === status) {
    return true;
  }

  const target = resolveDropTarget(columns, overId);
  return target?.status === status;
}

function resolveDropTarget(columns: ScrumBoardColumn[], overId: string | null) {
  const directColumn = parseScrumColumnDropId(overId);
  if (directColumn) {
    const targetColumn = columns.find((column) => column.status === directColumn);
    return targetColumn ? { index: targetColumn.cards.length, status: directColumn } : null;
  }

  for (const column of columns) {
    const index = column.cards.findIndex((card) => card.id === overId);
    if (index >= 0) {
      return { index, status: column.status };
    }
  }

  return null;
}

function resolveKeyboardPreview(columns: ScrumBoardColumn[], preview: KeyboardPreview, key: string) {
  const columnIndex = columns.findIndex((column) => column.status === preview.status);
  if (columnIndex < 0) {
    return null;
  }

  if (key === "ArrowUp") {
    return { ...preview, index: Math.max(preview.index - 1, 0) };
  }

  if (key === "ArrowDown") {
    const nextLength = columns[columnIndex]?.cards.length ?? 0;
    return { ...preview, index: Math.min(preview.index + 1, nextLength) };
  }

  if (key === "ArrowLeft") {
    const previousColumn = columns[Math.max(columnIndex - 1, 0)];
    return {
      cardId: preview.cardId,
      status: previousColumn.status,
      index: Math.min(preview.index, previousColumn.cards.length),
    };
  }

  if (key === "ArrowRight") {
    const nextColumn = columns[Math.min(columnIndex + 1, columns.length - 1)];
    return {
      cardId: preview.cardId,
      status: nextColumn.status,
      index: Math.min(preview.index, nextColumn.cards.length),
    };
  }

  return null;
}
