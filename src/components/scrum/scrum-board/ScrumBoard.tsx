import { ScrumColumn } from "@/components/scrum/scrum-column";
import type { ScrumCardRecord, ScrumStatus } from "@/components/scrum/types";
import styles from "./ScrumBoard.module.css";

type ScrumBoardProps = {
  columns: Array<{ status: ScrumStatus; title: string; cards: ScrumCardRecord[] }>;
  onStatusChange: (cardId: string, status: ScrumStatus) => void;
};

export function ScrumBoard({ columns, onStatusChange }: ScrumBoardProps) {
  return (
    <div className={styles.board}>
      {columns.map((column) => (
        <ScrumColumn cards={column.cards} key={column.status} onStatusChange={onStatusChange} status={column.status} title={column.title} />
      ))}
    </div>
  );
}
