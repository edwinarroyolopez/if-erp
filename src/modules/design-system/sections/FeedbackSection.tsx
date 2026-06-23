import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { responsiveRules } from "@/modules/design-system/data/designSystemContent";
import styles from "../DesignSystemPage.module.css";

type FeedbackSectionProps = {
  onShowToast: (title: string, text: string) => void;
};

export function FeedbackSection({ onShowToast }: FeedbackSectionProps) {
  return (
    <>
      <section className={styles.section} id="feedback">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Feedback</div>
            <h2 className={styles.sectionTitle}>Toast, estados y foco visible</h2>
          </div>
        </div>
        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Feedback no bloqueante" title="Toast" />
            <CardBody className={styles.componentRow}>
              <Button onClick={() => onShowToast("Accion completada", "El componente Toast esta montado y reutilizable.")} variant="primary">Mostrar toast</Button>
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Badge tone="danger">Danger</Badge>
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Recomendaciones del primer release" title="Accesibilidad" />
            <CardBody className={styles.guidanceList}>
              <div>Focus visible consistente en botones, inputs, tabs y links.</div>
              <div>Drawer movil con Escape, restore focus y backdrop.</div>
              <div>Tabs con roles y estados seleccionados por teclado.</div>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="responsive-behavior">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Responsive behavior</div>
            <h2 className={styles.sectionTitle}>Breakpoints y degradacion controlada</h2>
          </div>
        </div>
        <Card>
          <CardBody className={styles.guidanceList}>
            {responsiveRules.map(([breakpoint, rule]) => <div key={breakpoint}><b>{breakpoint}</b> · {rule}</div>)}
          </CardBody>
        </Card>
      </section>
    </>
  );
}
