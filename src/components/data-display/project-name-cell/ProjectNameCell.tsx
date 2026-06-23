import styles from "./ProjectNameCell.module.css";

export function ProjectNameCell({ name }: { name: string }) {
  return (
    <div className={styles.projectNameCell}>
      <span aria-hidden="true" className={styles.projectThumb} />
      <span>{name}</span>
    </div>
  );
}
