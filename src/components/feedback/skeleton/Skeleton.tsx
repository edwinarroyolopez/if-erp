import type { HTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./Skeleton.module.css";

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  width?: string;
  height?: string;
  radius?: "sm" | "md" | "pill";
};

export function Skeleton({ className, height, radius = "md", style, width, ...props }: SkeletonProps) {
  return <div aria-hidden={props["aria-hidden"] ?? true} className={cn(styles.skeleton, className)} data-radius={radius} style={{ ...style, height, width }} {...props} />;
}
