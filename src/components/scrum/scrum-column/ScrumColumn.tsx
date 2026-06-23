import { ScrumCard } from "@/components/scrum/scrum-card";
import type { ScrumCardRecord, ScrumStatus } from "@/components/scrum/types";
import styles from "./ScrumColumn.module.css";

type ScrumColumnProps = {
  title: string;
  status: ScrumStatus;
  cards: ScrumCardRecord[];
  onStatusChange: (cardId: string, status: ScrumStatus) => void;
};

export function ScrumColumn({ cards, onStatusChange, status, title }: ScrumColumnProps) {
  return (
    <section className={styles.column} data-status={status}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.caption}>{cards.length} cards</p>
        </div>
        <span className={styles.count}>{cards.length}</span>
      </div>
      <div className={styles.stack}>
        {cards.length ? (
          cards.map((card) => <ScrumCard card={card} key={card.id} onStatusChange={onStatusChange} />)
        ) : (
          <div className={styles.placeholder}>Sin cards en {title.toLowerCase()}.</div>
        )}
      </div>
    </section>
  );
}
