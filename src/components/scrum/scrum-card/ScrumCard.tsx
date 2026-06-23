import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrumPriority, ScrumCardRecord, SCRUM_PRIORITY_LABELS, ScrumStatus } from "@/components/scrum/types";
import { ScrumStatusControl } from "@/components/scrum/scrum-status-control";
import styles from "./ScrumCard.module.css";

type ScrumCardProps = {
  card: ScrumCardRecord;
  onStatusChange: (cardId: string, status: ScrumStatus) => void;
};

export function ScrumCard({ card, onStatusChange }: ScrumCardProps) {
  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <Badge tone={priorityTone(card.priority)}>{SCRUM_PRIORITY_LABELS[card.priority]}</Badge>
        {card.estimate ? <span className={styles.estimate}>{card.estimate} pts</span> : null}
      </div>
      <div className={styles.copy}>
        <strong>{card.title}</strong>
        {card.description ? <p>{card.description}</p> : null}
      </div>
      <ScrumCardMeta createdAt={card.createdAt} owner={card.owner} />
      <ScrumStatusControl label="Estado" onChange={(status) => onStatusChange(card.id, status)} value={card.status} />
    </Card>
  );
}

export function ScrumCardMeta({ createdAt, owner }: { owner?: string; createdAt: string }) {
  return (
    <div className={styles.meta}>
      <span>{owner ? `Owner: ${owner}` : "Owner pendiente"}</span>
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
