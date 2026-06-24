import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import { useFormFieldState } from "@/components/forms/form-field";
import styles from "./TextInput.module.css";

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  state?: "default" | "invalid" | "success";
  loading?: boolean;
};

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { className, disabled, id, loading = false, readOnly, state = "default", ...props },
  ref,
) {
  const field = useFormFieldState();
  const invalid = state === "invalid" || Boolean(field?.invalid);
  const success = state === "success" || Boolean(field?.hasSuccess);
  const describedBy = [props["aria-describedby"], field?.hasDescription ? field.descriptionId : null, invalid ? field?.errorId : null, !invalid && success ? field?.successId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <input
      {...props}
      aria-busy={loading || field?.loading || undefined}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      aria-required={(props.required ?? field?.required) || undefined}
      className={cn(styles.input, className)}
      data-disabled={disabled ?? field?.disabled}
      data-loading={loading || field?.loading}
      data-readonly={readOnly ?? field?.readOnly}
      data-state={invalid ? "invalid" : success ? "success" : "default"}
      disabled={disabled ?? field?.disabled}
      id={id ?? field?.controlId}
      required={props.required ?? field?.required}
      readOnly={readOnly ?? field?.readOnly}
      ref={ref}
    />
  );
});
