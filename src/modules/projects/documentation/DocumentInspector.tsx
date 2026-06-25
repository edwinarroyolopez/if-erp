import { Card, CardBody, CardHeader } from "@/components/ui/card";
import type { ProjectDocumentPage } from "@/services/api/api-contracts";
import { DocumentStatusBadge } from "./DocumentStatusBadge";
import { TraceabilityLink } from "./TraceabilityLink";
import { VersionBadge } from "./VersionBadge";
import styles from "./ProjectDocumentationPage.module.css";

export function DocumentInspector({ page }: { page?: ProjectDocumentPage }) {
  if (!page) {
    return (
      <aside className={styles.inspectorPanel}>
        <Card>
          <CardHeader title="Inspector" description="Selecciona o crea una pagina." />
        </Card>
      </aside>
    );
  }

  return (
    <aside className={styles.inspectorPanel}>
      <Card>
        <CardHeader title="Inspector" description="Metadata y trazabilidad de la pagina." />
        <CardBody>
          <dl className={styles.metaGrid}>
            <dt>Estado</dt>
            <dd><DocumentStatusBadge status={page.status} /></dd>
            <dt>Version</dt>
            <dd><VersionBadge version={page.version} /></dd>
            <dt>Tipo</dt>
            <dd>{page.pageType}</dd>
            <dt>Fuente</dt>
            <dd>{page.source}</dd>
            <dt>Slug</dt>
            <dd>{page.slug}</dd>
            <dt>Orden</dt>
            <dd>{page.sortOrder}</dd>
            <dt>Actualizada</dt>
            <dd>{new Date(page.updatedAt).toLocaleString("es")}</dd>
          </dl>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Trazabilidad" description="Campos estructurados de Loop 3." />
        <CardBody>
          <TraceabilitySection items={page.facts} title="Hechos" />
          <TraceabilitySection items={page.assumptions} title="Supuestos" />
          <TraceabilitySection items={page.decisions} title="Decisiones" />
          <TraceabilitySection items={page.risks} title="Riesgos" />
          <TraceabilitySection items={page.openQuestions} title="Preguntas abiertas" />
        </CardBody>
      </Card>
    </aside>
  );
}

function TraceabilitySection({ items, title }: { items: string[]; title: string }) {
  return (
    <section className={styles.traceabilitySection}>
      <h3>{title}</h3>
      {items.length === 0 ? <p>Sin registros.</p> : items.map((item) => <TraceabilityLink key={item} label={item} />)}
    </section>
  );
}
