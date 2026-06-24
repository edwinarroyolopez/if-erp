import type { HTMLAttributes, ReactNode } from "react";
import { InflightIcon } from "@/lib/design-system/icons";
import { cn } from "@/lib/design-system/utils";
import styles from "./InlineFeedback.module.css";

type InlineFeedbackProps = HTMLAttributes<HTMLDivElement> & {
  tone?: "info" | "success" | "warning" | "danger";
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  icon?: ReactNode;
};

const toneIcons: Record<NonNullable<InlineFeedbackProps["tone"]>, ReactNode> = {
  info: <InflightIcon name="info" size={16} />,
  success: <InflightIcon name="check" size={16} />,
  warning: <InflightIcon name="warning" size={16} />,
  danger: <InflightIcon name="warning" size={16} />,
};

export function InlineFeedback({ action, className, compact = false, description, icon, role, title, tone = "info", ...props }: InlineFeedbackProps) {
  const resolvedRole = role ?? (tone === "danger" ? "alert" : "status");

  return (
    <div aria-live={resolvedRole === "alert" ? "assertive" : "polite"} className={cn(styles.feedback, className)} data-compact={compact} data-tone={tone} role={resolvedRole} {...props}>
      <span aria-hidden="true" className={styles.marker}>{icon ?? toneIcons[tone]}</span>
      <div className={styles.copy}>
        <strong className={styles.title}>{title}</strong>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
