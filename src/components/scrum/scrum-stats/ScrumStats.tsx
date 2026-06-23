import styles from "./ScrumStats.module.css";

type ScrumStatsProps = {
  items: Array<{ label: string; value: number; hint?: string }>;
};

export function ScrumStats({ items }: ScrumStatsProps) {
  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <div className={styles.stat} key={item.label}>
          <span className={styles.value}>{item.value}</span>
          <strong className={styles.label}>{item.label}</strong>
          {item.hint ? <span className={styles.hint}>{item.hint}</span> : null}
        </div>
      ))}
    </div>
  );
}
