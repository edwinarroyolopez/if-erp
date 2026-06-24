import { createContext, useContext, useId } from "react";
import type { HTMLAttributes, LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./FormField.module.css";

type FormFieldContextValue = {
  controlId: string;
  descriptionId: string;
  errorId: string;
  successId: string;
  required: boolean;
  invalid: boolean;
  disabled: boolean;
  readOnly: boolean;
  loading: boolean;
  hasDescription: boolean;
  hasError: boolean;
  hasSuccess: boolean;
};

type FormFieldProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  success?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
};

type FieldLabelProps = LabelHTMLAttributes<HTMLLabelElement> & {
  required?: boolean;
};

type FieldDescriptionProps = HTMLAttributes<HTMLParagraphElement> & {
  tone?: "muted" | "success";
};

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export function FormField({
  children,
  className,
  description,
  disabled = false,
  error,
  label,
  loading = false,
  readOnly = false,
  required = false,
  success,
  ...props
}: FormFieldProps) {
  const generatedId = useId().replace(/:/g, "");
  const controlId = `${generatedId}-control`;
  const descriptionId = `${generatedId}-description`;
  const errorId = `${generatedId}-error`;
  const successId = `${generatedId}-success`;
  const invalid = Boolean(error);

  return (
    <FormFieldContext.Provider
      value={{
        controlId,
        descriptionId,
        disabled,
        errorId,
        hasDescription: Boolean(description),
        hasError: invalid,
        hasSuccess: Boolean(success) && !invalid,
        invalid,
        loading,
        readOnly,
        required,
        successId,
      }}
    >
      <div
        aria-busy={loading || undefined}
        className={cn(styles.field, className)}
        data-disabled={disabled}
        data-invalid={invalid}
        data-loading={loading}
        data-required={required}
        data-readonly={readOnly}
        data-success={Boolean(success) && !invalid}
        {...props}
      >
        {label ? <FieldLabel required={required}>{label}</FieldLabel> : null}
        {description ? <FieldDescription>{description}</FieldDescription> : null}
        {children}
        {invalid ? <FieldError>{error}</FieldError> : success ? <FieldDescription tone="success">{success}</FieldDescription> : null}
      </div>
    </FormFieldContext.Provider>
  );
}

export function FieldLabel({ children, className, htmlFor, required, ...props }: FieldLabelProps) {
  const field = useFormFieldState();

  return (
    <label className={cn(styles.label, className)} htmlFor={htmlFor ?? field?.controlId} {...props}>
      <span>{children}</span>
      {(required ?? field?.required) ? <small className={styles.required}>Requerido</small> : null}
    </label>
  );
}

export function FieldDescription({ children, className, tone = "muted", ...props }: FieldDescriptionProps) {
  const field = useFormFieldState();

  return (
    <p aria-live={tone === "success" ? "polite" : undefined} className={cn(styles.description, className)} data-tone={tone} id={tone === "success" ? field?.successId : field?.descriptionId} {...props}>
      {children}
    </p>
  );
}

export function FieldError({ children, className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const field = useFormFieldState();

  return (
    <p aria-live="polite" className={cn(styles.error, className)} id={field?.errorId} role="alert" {...props}>
      {children}
    </p>
  );
}

export function useFormFieldState() {
  return useContext(FormFieldContext);
}
