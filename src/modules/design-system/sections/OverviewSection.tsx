import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InflightIcon } from "@/lib/design-system/icons";
import { overviewMetrics } from "@/modules/design-system/data/designSystemContent";
import styles from "../DesignSystemPage.module.css";

type OverviewSectionProps = {
  onNavigate: (id: string) => void;
};

export function OverviewSection({ onNavigate }: OverviewSectionProps) {
  return (
    <section className={styles.section} id="overview">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>ERP Platform Lead Technical Assessment</div>
          <h1 className={styles.sectionTitle}>Prueba tecnica convertida en design system publico</h1>
          <p className={styles.sectionDescription}>
            InflightOS extrae del prototipo original un lenguaje reusable para shell, datos, patrones tecnicos y documentacion viva.
          </p>
        </div>
      </div>

      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroBadge}>
            <span className={styles.pulse} />
            Demo funcional · enfoque en valor temprano
          </span>
          <h2 className={styles.heroTitle}>InflightOS une la operacion que hoy vive fragmentada.</h2>
          <p className={styles.heroDescription}>
            CRM, proyectos, vuelos, medios y facturacion conectados por eventos. El design system documenta cada bloque desde foundations hasta simulacion tecnica.
          </p>
          <div className={styles.heroActions}>
            <Button iconStart={<InflightIcon name="play" size={14} />} onClick={() => onNavigate("technical-simulator")} shell="hero" variant="primary">
              Ejecutar mission completed
            </Button>
            <Button onClick={() => onNavigate("architecture-diagram")} shell="hero" variant="secondary">
              Explorar arquitectura
            </Button>
          </div>
        </div>
      </div>

      <div className={styles.metricGrid}>
        {overviewMetrics.map((metric) => (
          <Card className={styles.metricCard} key={metric.label}>
            <div className={styles.metricTop}>
              <div className={styles.metricIcon}>
                <InflightIcon name={metric.icon} size={19} />
              </div>
              {metric.accentTone === "warning" ? <Badge tone="warning">{metric.accent}</Badge> : <span className={styles.metricTrend}>{metric.accent}</span>}
            </div>
            <div className={styles.metricValue}>{metric.value}</div>
            <div className={styles.metricLabel}>{metric.label}</div>
          </Card>
        ))}
      </div>
    </section>
  );
}
