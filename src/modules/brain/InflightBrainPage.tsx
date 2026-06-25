import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { BrainGraphLive, type BrainGraphSnapshot } from "./BrainGraphLive";
import graphSnapshot from "./graph-snapshot.json";
import styles from "./InflightBrainPage.module.css";

type BrainModel = {
  snapshot: BrainGraphSnapshot;
  metrics: {
    nodes: number;
    links: number;
    projects: number;
    domains: number;
  };
};

const model = graphSnapshot as BrainModel;

export function InflightBrainPage() {
  return (
    <div className={styles.page}>
      <Card className={styles.heroCard}>
        <CardHeader
          description="Snapshot dinamico del conocimiento compilado en graphify-if. Fuente: if-global.graph.json."
          title="InflightOS - Brain"
        />
        <CardBody className={styles.heroBody}>
          <div>
            <p className={styles.kicker}>Graphify IF global graph</p>
            <h1 className={styles.title}>El cerebro vivo de InflightOS</h1>
            <p className={styles.description}>
              Una foto animada del grafo global: proyectos, dominios y conexiones compiladas por graphify-if sin exponer listas internas del codigo.
            </p>
          </div>
          <div className={styles.metricsGrid}>
            <Metric label="Nodos" value={model.metrics.nodes.toLocaleString("es")} />
            <Metric label="Links" value={model.metrics.links.toLocaleString("es")} />
            <Metric label="Proyectos" value={model.metrics.projects.toLocaleString("es")} />
            <Metric label="Dominios" value={model.metrics.domains.toLocaleString("es")} />
          </div>
        </CardBody>
      </Card>

      <Card className={styles.graphCard}>
        <CardBody className={styles.graphBody}>
          <BrainGraphLive snapshot={model.snapshot} />
        </CardBody>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.metric}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
