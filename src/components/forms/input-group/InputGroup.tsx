import type { HTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import { useFormFieldState } from "@/components/forms/form-field";
import styles from "./InputGroup.module.css";

type InputGroupProps = HTMLAttributes<HTMLDivElement> & {
  state?: "default" | "invalid" | "success";
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
};

export function InputGroup({
  children,
  className,
  disabled,
  loading = false,
  readOnly,
  state = "default",
  ...props
}: InputGroupProps) {
  const field = useFormFieldState();
  const invalid = state === "invalid" || Boolean(field?.invalid);
  const success = state === "success" || Boolean(field?.hasSuccess);

  return (
    <div
      aria-busy={loading || field?.loading || undefined}
      className={cn(styles.group, className)}
      data-disabled={disabled ?? field?.disabled}
      data-input-group="true"
      data-loading={loading || field?.loading}
      data-readonly={readOnly ?? field?.readOnly}
      data-state={invalid ? "invalid" : success ? "success" : "default"}
      {...props}
    >
      {children}
    </div>
  );
}

export function InputPrefix({ children, className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn(styles.affix, styles.prefix, className)} {...props}>
      {children}
    </span>
  );
}

export function InputSuffix({ children, className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn(styles.affix, styles.suffix, className)} {...props}>
      {children}
    </span>
  );
}
