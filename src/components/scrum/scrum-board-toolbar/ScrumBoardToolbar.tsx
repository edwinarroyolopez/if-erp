import type { ScrumProject } from "@/components/scrum/types";
import { Button } from "@/components/ui/button";
import styles from "./ScrumBoardToolbar.module.css";

type ScrumBoardToolbarProps = {
  project: ScrumProject;
  totalCards: number;
  onCreateClick: () => void;
};

export function ScrumBoardToolbar({ onCreateClick, project, totalCards }: ScrumBoardToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.copy}>
        <strong>{project.name}</strong>
        <span>{[project.client, project.phase, `${totalCards} cards`].filter(Boolean).join(" · ")}</span>
      </div>
      <Button onClick={onCreateClick} variant="primary">
        Crear card
      </Button>
    </div>
  );
}
