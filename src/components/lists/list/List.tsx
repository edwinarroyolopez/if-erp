import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./List.module.css";

type ListProps = HTMLAttributes<HTMLDivElement> & {
  density?: "regular" | "compact";
};

type ListRowProps = {
  children: ReactNode;
  className?: string;
  id?: string;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  loading?: boolean;
  tone?: "default" | "operational";
  role?: string;
  tabIndex?: number;
  "aria-label"?: string;
  "aria-selected"?: boolean;
};

export function List({ children, className, density = "regular", ...props }: ListProps) {
  return (
    <div className={cn(styles.list, className)} data-density={density} {...props}>
      {children}
    </div>
  );
}

export function ListSection({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <section className={cn(styles.section, className)} {...props}>
      {children}
    </section>
  );
}

export function ListHeader({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.header, className)} {...props}>
      {children}
    </div>
  );
}

export function ListRow({ children, className, disabled = false, loading = false, onClick, selected = false, tone = "default", "aria-selected": ariaSelected, ...props }: ListRowProps) {
  const resolvedAriaSelected = ariaSelected ?? (props.role ? selected : undefined);
  const interactive = Boolean(onClick);

  const handleAction = () => {
    if (!disabled) {
      onClick?.();
    }
  };

  if (onClick && !props.role) {
    return (
      <button
        aria-disabled={disabled || undefined}
        className={cn(styles.row, styles.rowButton, className)}
        data-disabled={disabled}
        data-interactive="true"
        data-loading={loading}
        data-selected={selected}
        data-tone={tone}
        onClick={handleAction}
        type="button"
        {...props}
      >
        {children}
      </button>
    );
  }

  return (
      <div
        aria-disabled={interactive ? disabled || undefined : undefined}
        aria-selected={resolvedAriaSelected}
        className={cn(styles.row, interactive && styles.rowButton, className)}
        data-disabled={disabled}
        data-interactive={interactive ? "true" : undefined}
        data-loading={loading}
        data-selected={selected}
        data-tone={tone}
        onClick={handleAction}
        onKeyDown={(event) => {
          if (!interactive || disabled) {
            return;
          }

          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onClick?.();
          }
        }}
        tabIndex={interactive ? (disabled ? -1 : props.tabIndex ?? 0) : props.tabIndex}
        {...props}
      >
        {children}
      </div>
  );
}

export function ListItemLeading({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.leading, className)} {...props}>
      {children}
    </div>
  );
}

export function ListItemContent({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.content, className)} {...props}>
      {children}
    </div>
  );
}

export function ListItemTitle({ children, className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn(styles.title, className)} {...props}>
      {children}
    </p>
  );
}

export function ListItemDescription({ children, className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn(styles.description, className)} {...props}>
      {children}
    </p>
  );
}

export function ListItemMeta({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.meta, className)} {...props}>
      {children}
    </div>
  );
}

export function ListItemActions({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.actions, className)} {...props}>
      {children}
    </div>
  );
}

export function ListDivider({ className, ...props }: HTMLAttributes<HTMLHRElement>) {
  return <hr className={cn(styles.divider, className)} {...props} />;
}

export function ListEmptyState({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.empty, className)} {...props}>
      {children}
    </div>
  );
}
