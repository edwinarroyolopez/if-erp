import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./StickyActionBar.module.css";

type StickyActionBarProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  actions: ReactNode;
};

export function StickyActionBar({ actions, className, description, title, ...props }: StickyActionBarProps) {
  return (
    <div className={cn(styles.bar, className)} {...props}>
      <div className={styles.copy}>
        <strong>{title}</strong>
        {description ? <p>{description}</p> : null}
      </div>
      <div className={styles.actions}>{actions}</div>
    </div>
  );
}
