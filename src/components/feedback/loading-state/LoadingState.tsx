import type { HTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./LoadingState.module.css";

type LoadingStateProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  compact?: boolean;
};

export function LoadingState({ className, compact = false, description, title, ...props }: LoadingStateProps) {
  return (
    <div aria-busy="true" className={cn(styles.state, className)} data-compact={compact} role="status" {...props}>
      <span aria-hidden="true" className={styles.bar} />
      <div className={styles.copy}>
        <strong>{title}</strong>
        {description ? <p>{description}</p> : null}
      </div>
    </div>
  );
}
