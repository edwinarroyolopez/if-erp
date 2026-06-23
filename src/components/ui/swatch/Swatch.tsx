import styles from "./Swatch.module.css";

export function Swatch({ color, label }: { color: string; label: string }) {
  return <span aria-label={label} className={styles.swatch} style={{ background: color }} title={label} />;
}
