import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/feedback/loading-state";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { EmptyState } from "@/components/ui/empty-state";

type DataPageStateProps = {
  kind: "loading" | "empty" | "error";
  title: string;
  description: string;
  action?: ReactNode;
  onRetry?: () => void;
};

export function DataPageState({ action, description, kind, onRetry, title }: DataPageStateProps) {
  if (kind === "loading") {
    return <LoadingState description={description} title={title} />;
  }

  if (kind === "empty") {
    return <EmptyState description={description} primaryAction={action} title={title} variant="search" />;
  }

  return (
    <InlineFeedback
      action={
        onRetry ? (
          <Button onClick={onRetry} variant="secondary">
            Reintentar
          </Button>
        ) : action
      }
      title={title}
      description={description}
      tone="danger"
    />
  );
}
