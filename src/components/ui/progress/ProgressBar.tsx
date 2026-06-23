import styles from "./Progress.module.css";

export function ProgressBar({ label, tone = "solid", value }: { value: number; tone?: "solid" | "gradient"; label?: string }) {
  return (
    <div aria-label={label} aria-valuemax={100} aria-valuemin={0} aria-valuenow={value} className={styles.progressTrack} role="progressbar">
      <span className={styles.progressFill} data-tone={tone} style={{ width: `${value}%` }} />
    </div>
  );
}
