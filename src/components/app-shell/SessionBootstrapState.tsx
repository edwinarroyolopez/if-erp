import type { ReactNode } from "react";
import { BrandBlock } from "@/components/layout/brand-block";
import { LoadingState } from "@/components/feedback/loading-state";
import styles from "./SessionBootstrapState.module.css";

export function SessionBootstrapState({
  title = "Recuperando tu sesion",
  description = "InflightOS esta validando tu acceso y el contexto activo.",
  children,
}: {
  title?: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <BrandBlock subtitle="Operational ERP" />
        <LoadingState description={description} title={title} />
        {children}
      </div>
    </div>
  );
}
