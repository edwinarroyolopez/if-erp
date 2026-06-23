import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./InlineFeedback.module.css";

type InlineFeedbackProps = HTMLAttributes<HTMLDivElement> & {
  tone?: "info" | "success" | "warning" | "danger";
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
};

export function InlineFeedback({ action, className, compact = false, description, title, tone = "info", ...props }: InlineFeedbackProps) {
  return (
    <div className={cn(styles.feedback, className)} data-compact={compact} data-tone={tone} role="status" {...props}>
      <span aria-hidden="true" className={styles.marker} />
      <div className={styles.copy}>
        <strong>{title}</strong>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
