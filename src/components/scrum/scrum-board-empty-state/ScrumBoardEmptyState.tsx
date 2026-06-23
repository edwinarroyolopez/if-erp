import type { ReactNode } from "react";
import { EmptyState, EmptyStateCard } from "@/components/ui/empty-state";
import styles from "./ScrumBoardEmptyState.module.css";

type ScrumBoardEmptyStateProps = {
  title: string;
  description: string;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
};

export function ScrumBoardEmptyState({ description, primaryAction, secondaryAction, title }: ScrumBoardEmptyStateProps) {
  return (
    <EmptyStateCard className={styles.card}>
      <EmptyState description={description} primaryAction={primaryAction} secondaryAction={secondaryAction} title={title} variant="cards" />
    </EmptyStateCard>
  );
}
