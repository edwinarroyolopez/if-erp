import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProjectDocumentPage } from "@/services/api/api-contracts";
import { DocumentStatusBadge } from "./DocumentStatusBadge";
import { TraceabilityLink } from "./TraceabilityLink";
import { VersionBadge } from "./VersionBadge";
import styles from "./ProjectDocumentationPage.module.css";

const pageTypeLabels: Record<ProjectDocumentPage["pageType"], string> = {
  OVERVIEW: "Descripción general",
  OBJECTIVES: "Objetivos",
  SCOPE: "Alcance",
  TECHNOLOGIES: "Tecnologías",
  REQUIREMENTS: "Requisitos",
  ARCHITECTURE: "Arquitectura",
  TEAM: "Equipo",
  DEPENDENCIES: "Dependencias",
  DELIVERABLES: "Entregables",
  DELIVERY: "Entrega",
  RISKS: "Riesgos",
  DECISIONS: "Decisiones",
  CUSTOM: "Personalizada",
  NOTES: "Notas",
};

const sourceLabels: Record<ProjectDocumentPage["source"], string> = {
  MANUAL: "Manual",
  AI_IMPORT: "Importada con IA",
};

export function DocumentInspector({ hasPages, isCreating, page }: { hasPages: boolean; isCreating: boolean; page?: ProjectDocumentPage }) {
  if (!page) {
    const title = isCreating
      ? "Metadatos pendientes"
      : hasPages
        ? "Sin página seleccionada"
        : "Sin documentación para inspeccionar";
    const description = isCreating
      ? "Guarda el borrador para generar versión, fuente, orden y trazabilidad auditable."
      : hasPages
        ? "Selecciona una página del índice para revisar estado, versión, fuente y trazabilidad."
        : "Crea o importa una página para activar los metadatos del inspector.";

    return (
      <aside className={styles.inspectorPanel}>
        <Card>
          <CardHeader title="Inspector" description="Metadatos y trazabilidad de la página." />
          <CardBody>
            <EmptyState
              compact
              description={description}
              title={title}
              variant={isCreating ? "readonly" : "documents"}
            />
          </CardBody>
        </Card>
      </aside>
    );
  }

  return (
    <aside className={styles.inspectorPanel}>
      <Card>
        <CardHeader title="Inspector" description="Metadatos y trazabilidad de la página." />
        <CardBody>
          <dl className={styles.metaGrid}>
            <dt>Estado</dt>
            <dd><DocumentStatusBadge status={page.status} /></dd>
            <dt>Versión</dt>
            <dd><VersionBadge version={page.version} /></dd>
            <dt>Tipo</dt>
            <dd>{pageTypeLabels[page.pageType]}</dd>
            <dt>Fuente</dt>
            <dd>{sourceLabels[page.source]}</dd>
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
        <CardHeader title="Trazabilidad" description="Hechos, supuestos, decisiones, riesgos y preguntas." />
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
