import { forwardRef, useEffect, useRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/design-system/utils";
import styles from "./SelectionControl.module.css";

export type SelectionControlProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "type"> & {
  checked: boolean;
  indeterminate?: boolean;
  readOnly?: boolean;
  onChange?: (checked: boolean) => void;
};

export const SelectionControl = forwardRef<HTMLInputElement, SelectionControlProps>(function SelectionControl(
  {
    checked,
    className,
    disabled = false,
    indeterminate = false,
    onChange,
    readOnly = false,
    ...props
  },
  forwardedRef,
) {
  const internalRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (internalRef.current) {
      internalRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <span
      className={cn(styles.control, className)}
      data-checked={checked}
      data-disabled={disabled}
      data-indeterminate={indeterminate}
      data-readonly={readOnly}
    >
      <input
        {...props}
        aria-checked={indeterminate ? "mixed" : checked}
        aria-readonly={readOnly || undefined}
        checked={checked}
        className={styles.input}
        disabled={disabled}
        onChange={(event) => {
          if (readOnly) {
            event.preventDefault();
            return;
          }

          onChange?.(event.target.checked);
        }}
        ref={(node) => {
          internalRef.current = node;

          if (typeof forwardedRef === "function") {
            forwardedRef(node);
            return;
          }

          if (forwardedRef) {
            forwardedRef.current = node;
          }
        }}
        type="checkbox"
      />
      <span aria-hidden="true" className={styles.box}>
        <svg className={styles.check} viewBox="0 0 16 16">
          <path d="m3.3 8.2 3 3 6.4-6.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </svg>
        <span className={styles.dash} />
      </span>
    </span>
  );
});
