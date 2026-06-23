import styles from "./BrandBlock.module.css";

export function BrandBlock({ subtitle = "Public Design System" }: { subtitle?: string }) {
  return (
    <div>
      <div className={styles.brandRow}>
        <span aria-hidden="true" className={styles.brandMark} />
        <span className={styles.brandWordmark}>
          Inflight<em>OS</em>
        </span>
      </div>
      <div className={styles.brandSub}>{subtitle}</div>
    </div>
  );
}
