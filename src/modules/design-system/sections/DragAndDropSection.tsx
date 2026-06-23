import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import styles from "../DesignSystemPage.module.css";

export function DragAndDropSection() {
  return (
    <section className={styles.section} id="drag-and-drop">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>Drag and Drop</div>
          <h2 className={styles.sectionTitle}>Contrato de movimiento para cards y columnas</h2>
          <p className={styles.sectionDescription}>La interaccion primaria visible del Scrum vive aqui: overlay, continuidad, anuncios y fallback de estado.</p>
        </div>
      </div>

      <div className={styles.foundationGrid}>
        <Card>
          <CardHeader description="Input methods" title="Cobertura requerida" />
          <CardBody className={styles.guidanceList}>
            <div>Pointer y touch para mover entre columnas y reordenar.</div>
            <div>Teclado con lift, movimiento, drop y cancelacion.</div>
            <div>Focus restaurado sobre la handle logica despues de drop o cancel.</div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader description="Estados documentados" title="Visual language" />
          <CardBody className={styles.componentRow}>
            <Badge tone="info">dragging</Badge>
            <Badge tone="warning">drop target</Badge>
            <Badge tone="success">drop success</Badge>
            <Badge tone="danger">drop error</Badge>
          </CardBody>
        </Card>
      </div>

      <InlineFeedback compact description="Reduced motion elimina desplazamientos amplios pero conserva overlay, borde, estado de destino y announcement. El selector de estado sigue disponible como fallback accesible dentro de cada card." title="Accesibilidad, fallback y performance" tone="info" />
    </section>
  );
}
