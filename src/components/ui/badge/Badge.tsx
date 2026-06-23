import type { HTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./Badge.module.css";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

export function Badge({ children, className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span className={cn(styles.badge, className)} data-tone={tone} {...props}>
      {children}
    </span>
  );
}
