import { ProjectNameCell } from "@/components/data-display/project-name-cell";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { projectRows } from "@/modules/design-system/data/designSystemContent";
import styles from "../DesignSystemPage.module.css";

function statusTone(status: string) {
  if (status === "Entregado") return "success" as const;
  if (status === "Aprobacion") return "warning" as const;
  if (status === "Captura") return "info" as const;
  return "neutral" as const;
}

function riskTone(risk: string) {
  if (risk === "Normal") return "success" as const;
  if (risk === "Sample") return "warning" as const;
  return "danger" as const;
}

export function DataDisplaySection() {
  return (
    <section className={styles.section} id="tables-progress">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>Data display</div>
          <h2 className={styles.sectionTitle}>Tables, project rows y progress</h2>
          <p className={styles.sectionDescription}>Las superficies densas del prototipo se descomponen en tabla base, row cell reutilizable, barras de progreso y listas numeradas.</p>
        </div>
      </div>

      <div className={styles.subsectionGrid}>
        <Card className={styles.spanTwo}>
          <CardHeader description="Project row con thumbnail decorativo" title="Portfolio & delivery" />
          <div className={styles.tableWrap}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Cliente</th>
                  <th>Estado demo</th>
                  <th>Progreso</th>
                  <th>Riesgo</th>
                </tr>
              </thead>
              <tbody>
                {projectRows.map((project) => (
                  <tr key={project.name}>
                    <td><ProjectNameCell name={project.name} /></td>
                    <td>{project.client}</td>
                    <td><Badge tone={statusTone(project.status)}>{project.status}</Badge></td>
                    <td>
                      <div className={styles.progressInline}>
                        <ProgressBar label={`${project.name} progress`} value={project.progress} />
                        <span className={styles.progressValue}>{project.progress}%</span>
                      </div>
                    </td>
                    <td><Badge tone={riskTone(project.risk)}>{project.risk}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader description="Numbered list y progress rows" title="Operational bottlenecks" />
          <CardBody>
            <ol className={styles.numberList}>
              <li><span className={styles.numberPill}>7</span><div><b>Permisos pendientes</b><p>Miami, New York y Los Angeles.</p></div></li>
              <li><span className={styles.numberPill}>3</span><div><b>Samples esperando cliente</b><p>Bloquean 1,140 assets.</p></div></li>
              <li><span className={styles.numberPill}>2</span><div><b>Mantenimiento preventivo</b><p>Inspire 3 y Mavic 3 Pro.</p></div></li>
            </ol>
            <div className={styles.progressRows}>
              <div className={styles.progressRow}><b>Villa Miami</b><ProgressBar label="Villa Miami" value={78} /><span>78%</span></div>
              <div className={styles.progressRow}><b>Olara</b><ProgressBar label="Olara" value={46} /><span>46%</span></div>
              <div className={styles.progressRow}><b>Baccarat</b><ProgressBar label="Baccarat" value={100} /><span>100%</span></div>
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}
