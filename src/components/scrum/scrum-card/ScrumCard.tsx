import type { ButtonHTMLAttributes } from "react";
import { ScrumPriority, ScrumCardRecord, SCRUM_PRIORITY_LABELS, ScrumStatus, ScrumStatusOption } from "@/components/scrum/types";
import { ScrumStatusControl } from "@/components/scrum/scrum-status-control";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { InflightIcon } from "@/lib/design-system/icons";
import styles from "./ScrumCard.module.css";

type ScrumCardProps = {
  card: ScrumCardRecord;
  onStatusChange: (cardId: string, status: ScrumStatus) => void;
  dragHandleProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  dragHandleId?: string;
  dragHandleLabel?: string;
  selected?: boolean;
  dragging?: boolean;
  overlay?: boolean;
  disabled?: boolean;
  statusOptions?: ScrumStatusOption[];
  onViewCard?: (card: ScrumCardRecord) => void;
};

export function ScrumCard({
  card,
  disabled = false,
  dragHandleId,
  dragHandleLabel = `Mover ${card.title}`,
  dragHandleProps,
  dragging = false,
  onStatusChange,
  onViewCard,
  overlay = false,
  selected = false,
  statusOptions,
}: ScrumCardProps) {
  return (
    <Card className={styles.card} data-disabled={disabled} data-dragging={dragging} data-overlay={overlay} data-selected={selected}>
      <div className={styles.header}>
        <div className={styles.headerMeta}>
          <Badge tone={priorityTone(card.priority)}>{SCRUM_PRIORITY_LABELS[card.priority]}</Badge>
          {card.estimate ? <span className={styles.estimate}>{card.estimate} pts</span> : null}
        </div>
        <div className={styles.headerActions}>
          {!overlay && onViewCard ? (
            <button aria-label={`Ver detalle de ${card.title}`} className={styles.detailButton} onClick={() => onViewCard(card)} type="button">
              <InflightIcon name="eye" size={16} />
            </button>
          ) : null}
          {dragHandleProps ? (
            <button {...dragHandleProps} aria-label={dragHandleLabel} className={styles.dragHandle} data-scrum-handle={dragHandleId} type="button">
              <span aria-hidden="true" className={styles.dragGrip}>
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className={styles.dragLabel}>Mover</span>
            </button>
          ) : null}
        </div>
      </div>
      <div className={styles.copy}>
        <strong>{card.title}</strong>
        {card.description ? <p>{card.description}</p> : null}
      </div>
      <ScrumCardMeta createdAt={card.createdAt} owner={card.owner} />
      {!overlay ? (
        <div className={styles.footer}>
          <ScrumStatusControl label="Fallback de estado" onChange={(status) => onStatusChange(card.id, status)} options={statusOptions} value={card.status} />
        </div>
      ) : null}
    </Card>
  );
}

export function ScrumCardMeta({ createdAt, owner }: { owner?: string; createdAt: string }) {
  return (
    <div className={styles.meta}>
      <span>{owner ? `Owner · ${owner}` : "Owner pendiente"}</span>
      <span>{new Date(createdAt).toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}</span>
    </div>
  );
}

function priorityTone(priority: ScrumPriority) {
  if (priority === "high") {
    return "danger" as const;
  }

  if (priority === "medium") {
    return "warning" as const;
  }

  return "info" as const;
}
