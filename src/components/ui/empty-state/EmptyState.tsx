import type { HTMLAttributes, ReactNode } from "react";
import { InflightIcon } from "@/lib/design-system/icons";
import { cn } from "@/lib/design-system/utils";
import styles from "./EmptyState.module.css";

export type EmptyStateVariant = "projects" | "cards" | "search" | "missions" | "media" | "permissions" | "documents" | "error" | "readonly";

export type EmptyStateProps = {
  variant?: EmptyStateVariant;
  title: string;
  description: string;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  compact?: boolean;
  icon?: ReactNode;
  className?: string;
};

const variantIcons: Record<EmptyStateVariant, ReactNode> = {
  projects: <InflightIcon name="project" size={26} />,
  cards: <InflightIcon name="grid" size={26} />,
  search: <InflightIcon name="search" size={26} />,
  missions: <InflightIcon name="flight" size={26} />,
  media: <InflightIcon name="image" size={26} />,
  permissions: <InflightIcon name="shield" size={26} />,
  documents: <InflightIcon name="copy" size={26} />,
  error: <InflightIcon name="warning" size={26} />,
  readonly: <InflightIcon name="lock" size={26} />,
};

export function EmptyState({
  className,
  compact = false,
  description,
  icon,
  primaryAction,
  secondaryAction,
  title,
  variant = "cards",
}: EmptyStateProps) {
  return (
    <div className={cn(styles.state, className)} data-compact={compact} data-variant={variant}>
      <EmptyStateIcon>{icon ?? variantIcons[variant]}</EmptyStateIcon>
      <div className={styles.copy}>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      {primaryAction || secondaryAction ? <EmptyStateActions primaryAction={primaryAction} secondaryAction={secondaryAction} /> : null}
    </div>
  );
}

export function EmptyStateIcon({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div aria-hidden="true" className={cn(styles.iconOrb, className)} {...props}>
      {children}
    </div>
  );
}

export function EmptyStateActions({
  className,
  primaryAction,
  secondaryAction,
}: {
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(styles.actions, className)}>
      {primaryAction}
      {secondaryAction}
    </div>
  );
}

export function EmptyStateCard({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.card, className)} {...props}>
      {children}
    </div>
  );
}
