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
  return (
    <div aria-label={ariaLabel} className={styles.segmented} data-appearance={appearance} role={role}>
      {items.map((item) => {
        const active = item.value === value;

        return (
          <button
            aria-pressed={role === "group" ? active : undefined}
            aria-selected={role === "tablist" ? active : undefined}
            className={styles.segmentButton}
            data-active={active}
            key={item.value}
            onClick={() => onChange(item.value)}
            role={role === "tablist" ? "tab" : undefined}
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
