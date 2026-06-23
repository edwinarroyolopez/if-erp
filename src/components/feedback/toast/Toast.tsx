import type { ReactNode } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./Toast.module.css";

export type ToastProps = {
  open: boolean;
  title: string;
  text: string;
  icon?: ReactNode;
  tone?: "info" | "success" | "warning" | "danger";
  className?: string;
};

export function Toast({ className, icon, open, text, title, tone = "info" }: ToastProps) {
  return (
    <div aria-atomic="true" aria-live="polite" className={cn(styles.toast, className)} data-open={open} data-tone={tone} role="status">
      {icon}
      <div>
        <strong className={styles.toastTitle}>{title}</strong>
        <span className={styles.toastText}>{text}</span>
      </div>
    </div>
  );
}
