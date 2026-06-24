import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import styles from "../DesignSystemPage.module.css";

const motionTokens = [
  ["Instant", "80ms · feedback inmediato"],
  ["Fast", "140ms · hover, focus, press"],
  ["Base", "200ms · continuity state"],
  ["Slow", "280ms · overlays y cambios amplios"],
] as const;

export function InteractionSection() {
  return (
    <>
      <section className={styles.section} id="motion-language">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Motion Language</div>
            <h2 className={styles.sectionTitle}>Respuesta, continuidad y cambio visible</h2>
            <p className={styles.sectionDescription}>InflightOS usa motion para confirmar intencion, conservar continuidad y mostrar cambio operacional. No para decorar la pantalla.</p>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Duraciones semanticas" title="Motion tokens" />
            <CardBody className={styles.guidanceList}>
              {motionTokens.map(([label, detail]) => (
                <div key={label}>
                  <b>{label}</b> · {detail}
                </div>
              ))}
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Bloqueos obligatorios" title="Nunca permitido" />
            <CardBody className={styles.guidanceList}>
              <div>No usar `transition: all` ni delays artificiales.</div>
              <div>No introducir loops decorativos infinitos.</div>
              <div>No ocultar latencia real con animacion.</div>
              <div>No copiar el vestuario visual de Clarity.</div>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="interaction-states">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Interaction States</div>
            <h2 className={styles.sectionTitle}>Hover, press, focus, seleccion y feedback</h2>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Estados base" title="Action primitives" />
            <CardBody className={styles.componentRow}>
              <Button variant="primary">Primary</Button>
              <Button loading variant="primary">Processing</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button disabled variant="secondary">Disabled</Button>
              <Button variant="danger">Error state</Button>
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Lectura de estados" title="Operational feedback" />
            <CardBody className={styles.guidanceList}>
              <InlineFeedback compact description="El cambio se confirma con superficie, borde, tono y continuidad de foco." title="Selected y success no dependen solo del color" tone="success" />
              <InlineFeedback compact description="Loading, warning y error explican que esta pasando y que esperar." title="Los estados deben hablar" tone="warning" />
            </CardBody>
          </Card>
        </div>

        <div className={styles.componentRow}>
          <Badge tone="info">hover</Badge>
          <Badge tone="warning">press</Badge>
          <Badge tone="success">selected</Badge>
          <Badge tone="danger">error</Badge>
        </div>
      </section>

      <section className={styles.section} id="reduced-motion">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Reduced Motion</div>
            <h2 className={styles.sectionTitle}>Menos desplazamiento, misma comprension</h2>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Fallback por sistema" title="Que se conserva" />
            <CardBody className={styles.guidanceList}>
              <div>Borde, superficie, opacidad, texto y anuncios accesibles.</div>
              <div>Drag funcional con overlay y drop feedback minimizados.</div>
              <div>Focus visible, restore focus y continuidad de estado.</div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Lo que se elimina" title="Que se reduce" />
            <CardBody className={styles.guidanceList}>
              <div>Desplazamientos amplios y escalados no esenciales.</div>
              <div>Transiciones largas de shell, overlays y board.</div>
              <div>Cualquier respiracion ornamental sin valor funcional.</div>
            </CardBody>
          </Card>
        </div>
      </section>
    </>
  );
}
