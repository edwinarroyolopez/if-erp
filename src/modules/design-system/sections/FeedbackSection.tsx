import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { LoadingState } from "@/components/feedback/loading-state";
import { Skeleton } from "@/components/feedback/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { responsiveRules } from "@/modules/design-system/data/designSystemContent";
import styles from "../DesignSystemPage.module.css";

type FeedbackSectionProps = {
  onShowToast: (title: string, text: string, tone?: "info" | "success" | "warning" | "danger") => void;
};

export function FeedbackSection({ onShowToast }: FeedbackSectionProps) {
  return (
    <>
      <section className={styles.section} id="feedback-states">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Feedback States</div>
            <h2 className={styles.sectionTitle}>Toast, inline feedback, loading y skeleton</h2>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Feedback no bloqueante" title="Toast" />
            <CardBody className={styles.componentRow}>
              <Button onClick={() => onShowToast("Accion completada", "El componente Toast esta montado y reutilizable.", "success")} variant="primary">Success</Button>
              <Button onClick={() => onShowToast("Revision requerida", "Existe una decision pendiente en el tablero activo.", "warning")} variant="secondary">Warning</Button>
              <Button onClick={() => onShowToast("Persistencia fallida", "La demo revirtio el drop para conservar continuidad.", "danger")} variant="danger">Error</Button>
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Badge tone="danger">Danger</Badge>
            </CardBody>
          </Card>

          <Card>
            <CardHeader description="Respuestas embebidas en contexto" title="Inline feedback" />
            <CardBody className={styles.guidanceList}>
              <InlineFeedback compact description="La operacion se guardo y el foco permanece en el mismo contexto." title="Success inline" tone="success" />
              <InlineFeedback compact description="El siguiente drop puede fallar de forma simulada para verificar rollback." title="Warning inline" tone="warning" />
              <InlineFeedback compact description="La validacion debe explicar que corregir y no depender solo del color." title="Error inline" tone="danger" />
            </CardBody>
          </Card>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Loading con contexto" title="Loading state" />
            <CardBody className={styles.guidanceList}>
              <LoadingState description="Sincronizando orden, estado y announcements del board actual." title="Guardando cambios del tablero" />
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Placeholder sin ruido" title="Skeleton" />
            <CardBody className={styles.guidanceList}>
              <Skeleton height="18px" width="48%" />
              <Skeleton height="14px" width="82%" />
              <Skeleton height="14px" width="74%" />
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
