import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./IconButton.module.css";

export function IconButton({ className, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cn(styles.iconButton, className)} type={type} {...props} />;
}
