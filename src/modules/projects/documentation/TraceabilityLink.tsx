import styles from "./ProjectDocumentationPage.module.css";

export function TraceabilityLink({ label }: { label: string }) {
  return <span className={styles.traceabilityLink}>{label}</span>;
}
