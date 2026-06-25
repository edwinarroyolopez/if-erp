"use client";

import type { KeyboardEvent } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { getScrumColumnDropId } from "@/components/scrum/dnd";
import { SortableScrumCard } from "@/components/scrum/scrum-card";
import type { ScrumCardRecord, ScrumStatus, ScrumStatusOption } from "@/components/scrum/types";
import styles from "./ScrumColumn.module.css";

type ScrumColumnProps = {
  title: string;
  description: string;
  status: ScrumStatus;
  cards: ScrumCardRecord[];
  onStatusChange: (cardId: string, status: ScrumStatus) => void;
  onViewCard?: (card: ScrumCardRecord) => void;
  onHandleKeyDown: (event: KeyboardEvent<HTMLButtonElement>, card: ScrumCardRecord) => void;
  activeTarget?: boolean;
  keyboardPreview?: { cardId: string; status: ScrumStatus; index: number } | null;
  statusOptions?: ScrumStatusOption[];
};

export function ScrumColumn({ activeTarget = false, cards, description, keyboardPreview, onHandleKeyDown, onStatusChange, onViewCard, status, statusOptions, title }: ScrumColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: getScrumColumnDropId(status),
    data: { status, type: "column" },
  });
  const indicatorIndex = keyboardPreview?.status === status ? keyboardPreview.index : null;

  return (
    <section className={styles.column} data-active={activeTarget || isOver} data-status={status} data-testid={`scrum-column-${status}`} ref={setNodeRef}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.caption}>{description}</p>
        </div>
        <span className={styles.count}>{cards.length}</span>
      </div>

      <SortableContext items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div className={styles.stack}>
          {indicatorIndex === 0 ? <div className={styles.dropIndicator}>Insercion actual</div> : null}

          {cards.length ? (
            cards.map((card, index) => (
              <div className={styles.cardSlot} key={card.id}>
                <SortableScrumCard
                  card={card}
                  onHandleKeyDown={onHandleKeyDown}
                  onStatusChange={onStatusChange}
                  onViewCard={onViewCard}
                  selected={keyboardPreview?.cardId === card.id}
                  statusOptions={statusOptions}
                />
                {indicatorIndex === index + 1 ? <div className={styles.dropIndicator}>Insercion actual</div> : null}
              </div>
            ))
          ) : (
            <div className={styles.placeholder}>{activeTarget || isOver ? `Suelta aqui para mover la primera card a ${title.toLowerCase()}.` : `Sin cards en ${title.toLowerCase()}.`}</div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}
