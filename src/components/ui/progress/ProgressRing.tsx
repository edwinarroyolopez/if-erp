import styles from "./Progress.module.css";

export function ProgressRing({ label, value, valueLabel }: { value: number; valueLabel: string; label: string }) {
  return (
    <div
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className={styles.progressRing}
      role="progressbar"
      style={{ ["--progress-value" as string]: value }}
    >
      <div className={styles.progressRingContent}>
        <span className={styles.progressRingValue}>{valueLabel}</span>
        <span className={styles.progressRingLabel}>{label}</span>
      </div>
    </div>
  );
}
