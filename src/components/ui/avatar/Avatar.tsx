import styles from "./Avatar.module.css";

export function Avatar({ initials, title }: { initials: string; title: string }) {
  return (
    <div className={styles.avatar} title={title}>
      {initials}
    </div>
  );
}
