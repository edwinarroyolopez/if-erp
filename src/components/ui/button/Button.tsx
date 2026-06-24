import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./Button.module.css";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "sm";
  shell?: "default" | "hero";
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
};

export function Button({
  "aria-busy": ariaBusy,
  children,
  className,
  disabled: disabledProp,
  fullWidth = false,
  iconEnd,
  iconStart,
  loading = false,
  shell = "default",
  size = "md",
  type = "button",
  variant = "secondary",
  ...props
}: ButtonProps) {
  const disabled = disabledProp || loading;

  return (
    <button
      className={cn(styles.button, fullWidth && styles.fullWidth, className)}
      aria-busy={ariaBusy || loading || undefined}
      data-loading={loading}
      data-shell={shell}
      data-size={size}
      data-variant={variant}
      disabled={disabled}
      type={type}
      {...props}
    >
      {loading ? <span aria-hidden="true" className={styles.spinner} /> : iconStart ? <span className={styles.leading}>{iconStart}</span> : null}
      <span className={styles.label}>{children}</span>
      {iconEnd ? <span className={styles.trailing}>{iconEnd}</span> : null}
    </button>
  );
}
