import type { ReactNode } from "react";
import { InflightIcon } from "@/lib/design-system/icons";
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

const toneIcons: Record<NonNullable<ToastProps["tone"]>, ReactNode> = {
  info: <InflightIcon name="info" size={16} />,
  success: <InflightIcon name="check" size={16} />,
  warning: <InflightIcon name="warning" size={16} />,
  danger: <InflightIcon name="warning" size={16} />,
};

export function Toast({ className, icon, open, text, title, tone = "info" }: ToastProps) {
  return (
    <div aria-atomic="true" aria-hidden={!open} aria-live={open ? "polite" : "off"} className={cn(styles.toast, className)} data-open={open} data-tone={tone} role={open ? "status" : undefined}>
      <span aria-hidden="true" className={styles.icon}>{icon ?? toneIcons[tone]}</span>
      <div>
        <strong className={styles.toastTitle}>{title}</strong>
        <span className={styles.toastText}>{text}</span>
      </div>
    </div>
  );
}
