import styles from "./Avatar.module.css";

export function Avatar({ initials, title }: { initials: string; title: string }) {
  return (
    <div aria-label={title} className={styles.avatar} role="img" title={title}>
      {initials}
    </div>
  );
}
