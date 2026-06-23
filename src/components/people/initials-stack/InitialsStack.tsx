import styles from "./InitialsStack.module.css";

export function InitialsStack({ initials }: { initials: readonly string[] | string[] }) {
  return (
    <div className={styles.initialsStack}>
      {initials.map((value) => (
        <i className={styles.initialBubble} key={value}>
          {value}
        </i>
      ))}
    </div>
  );
}
