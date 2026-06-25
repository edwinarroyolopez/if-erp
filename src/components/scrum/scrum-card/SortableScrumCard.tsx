"use client";

import type { KeyboardEvent } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ScrumCardRecord, ScrumStatus, ScrumStatusOption } from "@/components/scrum/types";
import { ScrumCard } from "./ScrumCard";

type SortableScrumCardProps = {
  card: ScrumCardRecord;
  onStatusChange: (cardId: string, status: ScrumStatus) => void;
  onViewCard?: (card: ScrumCardRecord) => void;
  onHandleKeyDown: (event: KeyboardEvent<HTMLButtonElement>, card: ScrumCardRecord) => void;
  selected?: boolean;
  statusOptions?: ScrumStatusOption[];
};

export function SortableScrumCard({ card, onHandleKeyDown, onStatusChange, onViewCard, selected = false, statusOptions }: SortableScrumCardProps) {
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id: card.id,
    data: {
      cardId: card.id,
      status: card.status,
      type: "card",
    },
  });
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition: prefersReducedMotion ? undefined : transition }}>
      <ScrumCard
        card={card}
        dragHandleId={card.id}
        dragHandleLabel={`Mover ${card.title}`}
        dragHandleProps={{
          ...attributes,
          ...listeners,
          onKeyDown: (event) => onHandleKeyDown(event, card),
        }}
        dragging={isDragging}
        onStatusChange={onStatusChange}
        onViewCard={onViewCard}
        selected={selected}
        statusOptions={statusOptions}
      />
    </div>
  );
}
