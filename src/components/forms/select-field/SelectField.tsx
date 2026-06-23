import { forwardRef } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import { useFormFieldState } from "@/components/forms/form-field";
import styles from "./SelectField.module.css";

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  children: ReactNode;
  state?: "default" | "invalid" | "success";
};

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { children, className, disabled, id, state = "default", ...props },
  ref,
) {
  const field = useFormFieldState();
  const invalid = state === "invalid" || Boolean(field?.invalid);
  const success = state === "success" || Boolean(field?.hasSuccess);
  const describedBy = [props["aria-describedby"], field?.hasDescription ? field.descriptionId : null, invalid ? field?.errorId : null, !invalid && success ? field?.successId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <span className={styles.wrapper} data-disabled={disabled ?? field?.disabled} data-state={invalid ? "invalid" : success ? "success" : "default"}>
      <select
        {...props}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={cn(styles.select, className)}
        disabled={disabled ?? field?.disabled}
        id={id ?? field?.controlId}
        ref={ref}
      >
        {children}
      </select>
      <span aria-hidden="true" className={styles.indicator}>
        ▾
      </span>
    </span>
  );
});
