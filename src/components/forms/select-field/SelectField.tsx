import { forwardRef } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { InflightIcon } from "@/lib/design-system/icons";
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
    <span className={styles.wrapper} data-disabled={disabled ?? field?.disabled} data-loading={field?.loading} data-state={invalid ? "invalid" : success ? "success" : "default"}>
      <select
        {...props}
        aria-busy={field?.loading || undefined}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-required={(props.required ?? field?.required) || undefined}
        className={cn(styles.select, className)}
        disabled={disabled ?? field?.disabled}
        id={id ?? field?.controlId}
        ref={ref}
        required={props.required ?? field?.required}
      >
        {children}
      </select>
      <span aria-hidden="true" className={styles.indicator}>
        <InflightIcon name="chevron-down" size={16} />
      </span>
    </span>
  );
});
