import { useId } from "react";
import styles from "./SegmentedControl.module.css";

type SegmentedControlProps<T extends string> = {
  value: T;
  items: Array<{ value: T; label: string; count?: number }>;
  onChange: (value: T) => void;
  ariaLabel: string;
  appearance?: "surface" | "dark";
  role?: "tablist" | "group";
};

export function SegmentedControl<T extends string>({ appearance = "surface", ariaLabel, items, onChange, role = "group", value }: SegmentedControlProps<T>) {
  const baseId = useId().replace(/:/g, "");

  return (
    <div aria-label={ariaLabel} className={styles.segmented} data-appearance={appearance} role={role}>
      {items.map((item, index) => {
        const active = item.value === value;

        return (
          <button
            aria-pressed={role === "group" ? active : undefined}
            aria-selected={role === "tablist" ? active : undefined}
            className={styles.segmentButton}
            data-active={active}
            id={role === "tablist" ? `${baseId}-tab-${item.value}` : undefined}
            key={item.value}
            onKeyDown={(event) => {
              if (role !== "tablist") {
                return;
              }

              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                onChange(items[(index + 1) % items.length]?.value ?? item.value);
              }

              if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                onChange(items[(index - 1 + items.length) % items.length]?.value ?? item.value);
              }

              if (event.key === "Home") {
                event.preventDefault();
                onChange(items[0]?.value ?? item.value);
              }

              if (event.key === "End") {
                event.preventDefault();
                onChange(items[items.length - 1]?.value ?? item.value);
              }
            }}
            onClick={() => onChange(item.value)}
            role={role === "tablist" ? "tab" : undefined}
            tabIndex={role === "tablist" ? (active ? 0 : -1) : undefined}
            type="button"
          >
            {item.label}
            {typeof item.count === "number" ? ` ${item.count}` : ""}
          </button>
        );
      })}
    </div>
  );
}
