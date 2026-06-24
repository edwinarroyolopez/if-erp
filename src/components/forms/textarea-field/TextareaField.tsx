import { forwardRef } from "react";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import { useFormFieldState } from "@/components/forms/form-field";
import styles from "./TextareaField.module.css";

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  state?: "default" | "invalid" | "success";
};

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  { className, disabled, id, readOnly, rows = 4, state = "default", ...props },
  ref,
) {
  const field = useFormFieldState();
  const invalid = state === "invalid" || Boolean(field?.invalid);
  const success = state === "success" || Boolean(field?.hasSuccess);
  const describedBy = [props["aria-describedby"], field?.hasDescription ? field.descriptionId : null, invalid ? field?.errorId : null, !invalid && success ? field?.successId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <textarea
      {...props}
      aria-busy={field?.loading || undefined}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      aria-required={(props.required ?? field?.required) || undefined}
      className={cn(styles.textarea, className)}
      data-disabled={disabled ?? field?.disabled}
      data-loading={field?.loading}
      data-readonly={readOnly ?? field?.readOnly}
      data-state={invalid ? "invalid" : success ? "success" : "default"}
      disabled={disabled ?? field?.disabled}
      id={id ?? field?.controlId}
      required={props.required ?? field?.required}
      readOnly={readOnly ?? field?.readOnly}
      ref={ref}
      rows={rows}
    />
  );
});
