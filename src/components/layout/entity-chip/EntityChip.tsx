import styles from "./EntityChip.module.css";

export function EntityChip() {
  return (
    <div className={styles.entityChip}>
      <strong>Inflight Solutions LLC</strong>
      <span>Miami · entidad operativa seleccionada</span>
    </div>
  );
}
