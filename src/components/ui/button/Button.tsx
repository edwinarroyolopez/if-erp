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
};

export function Button({
  children,
  className,
  fullWidth = false,
  iconEnd,
  iconStart,
  shell = "default",
  size = "md",
  type = "button",
  variant = "secondary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(styles.button, fullWidth && styles.fullWidth, className)}
      data-shell={shell}
      data-size={size}
      data-variant={variant}
      type={type}
      {...props}
    >
      {iconStart}
      <span>{children}</span>
      {iconEnd}
    </button>
  );
}
