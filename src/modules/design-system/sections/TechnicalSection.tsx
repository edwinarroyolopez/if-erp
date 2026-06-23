"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InflightIcon } from "@/lib/design-system/icons";
import { codeTabs, designSystemCodeSamples } from "@/modules/design-system/data/designSystemCodeSamples";
import { missionOptions } from "@/modules/design-system/data/designSystemContent";
import { useMissionCompletedSimulator } from "@/modules/design-system/hooks/useMissionCompletedSimulator";
import styles from "../DesignSystemPage.module.css";

type TechnicalSectionProps = {
  onShowToast: (title: string, text: string) => void;
};

const stepLabels = [
  ["validate", "Validar mision y transicion"],
  ["transaction", "Transaccion: status + audit + outbox"],
  ["publish", "Publicar MissionCompleted.v1"],
  ["trigger", "Activar Image Automation"],
] as const;

export function TechnicalSection({ onShowToast }: TechnicalSectionProps) {
  const [activeCode, setActiveCode] = useState<(typeof codeTabs)[number]["value"]>(codeTabs[0].value);
  const simulator = useMissionCompletedSimulator();

  const activeSample = designSystemCodeSamples[activeCode];

  return (
    <>
      <section className={styles.section} id="forms">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Forms</div>
            <h2 className={styles.sectionTitle}>Form controls, checkbox row y request preview</h2>
            <p className={styles.sectionDescription}>Los controles del request builder funcionan como primitives de documentacion: select, input, textarea, checkbox row y preview monoespaciado.</p>
          </div>
        </div>
        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Controls" title="Request builder fields" />
            <CardBody className={styles.formGrid}>
              <label className={styles.field}><span>Mision</span><select className={styles.control} value={simulator.missionId} onChange={(event) => simulator.setMissionId(event.target.value as (typeof missionOptions)[number]["value"])}>{missionOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
              <label className={styles.field}><span>Idempotency-Key</span><input className={styles.control} onChange={(event) => simulator.setIdempotencyKey(event.target.value)} value={simulator.idempotencyKey} /></label>
              <label className={styles.field}><span>Completada por</span><input className={styles.control} onChange={(event) => simulator.setCompletedBy(event.target.value)} value={simulator.completedBy} /></label>
              <label className={styles.field}><span>Notas operativas</span><textarea className={styles.control} defaultValue="Outbox + auditoria + consumidor asincrono." rows={3} /></label>
              <label className={styles.checkboxRow}><input checked={simulator.sampleApproved} onChange={(event) => simulator.setSampleApproved(event.target.checked)} type="checkbox" /> Existe sample aprobado para el proyecto</label>
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Preview sincronizado" title="Request preview" />
            <CardBody>
              <pre className={styles.requestPreview}>{simulator.requestPreview}</pre>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="technical-simulator">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Technical simulator</div>
            <h2 className={styles.sectionTitle}>Request builder, simulation stepper y terminal</h2>
          </div>
          <div className={styles.componentRow}>
            <Button onClick={simulator.reset} variant="secondary">Reiniciar</Button>
            <Button disabled={simulator.running} iconStart={<InflightIcon name="play" size={14} />} onClick={() => void simulator.run()} variant="primary">Ejecutar request</Button>
          </div>
        </div>
        <div className={styles.technicalLayout}>
          <div className={styles.technicalColumn}>
            <Card>
              <CardHeader action={<Badge tone="info">API v1</Badge>} description="Prueba rutas exitosas, invalidas y duplicadas" title="Request builder" />
              <CardBody>
                <pre className={styles.requestPreview}>{simulator.requestPreview}</pre>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <div className={styles.eyebrow}>Pipeline</div>
                <div className={styles.stepper}>
                  {stepLabels.map(([key, label], index) => {
                    const state = simulator.stepStates[key];
                    return (
                      <div className={styles.simStep} data-state={state} key={key}>
                        <i>{state === "done" ? "✓" : state === "failed" ? "!" : index + 1}</i>
                        <span>{label}</span>
                      </div>
                    );
                  })}
                </div>
              </CardBody>
            </Card>
          </div>

          <div className={styles.technicalColumn}>
            <Card>
              <CardHeader action={<Badge tone={simulator.httpStatus.tone}>{simulator.httpStatus.label}</Badge>} description="Logs visibles para stakeholder tecnico" title="Execution trace" />
              <CardBody>
                <div className={styles.terminal}>
                  {simulator.terminalLines.map((line, index) => <div className={styles.terminalLine} data-tone={line.tone} key={`${line.text}-${index}`}>{line.text}</div>)}
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardHeader description="Visual state example" title="Criteria bars" />
              <CardBody className={styles.progressRows}>
                <div className={styles.progressRow}><b>Validacion</b><ProgressBar label="Validation" tone="gradient" value={100} /><span>100%</span></div>
                <div className={styles.progressRow}><b>Outbox</b><ProgressBar label="Outbox" tone="gradient" value={92} /><span>92%</span></div>
                <div className={styles.progressRow}><b>Observabilidad</b><ProgressBar label="Observability" tone="gradient" value={87} /><span>87%</span></div>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      <section className={styles.section} id="code-preview">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Code preview</div>
            <h2 className={styles.sectionTitle}>Code tabs y code block</h2>
          </div>
          <Button iconStart={<InflightIcon name="copy" size={13} />} onClick={async () => {
            await navigator.clipboard.writeText(activeSample.plain);
            onShowToast("Codigo copiado", "El fragmento activo esta en el portapapeles.");
          }} size="sm" variant="secondary">Copiar</Button>
        </div>
        <Card>
          <SegmentedControl appearance="dark" ariaLabel="Code tabs" items={codeTabs} onChange={(value) => setActiveCode(value)} role="tablist" value={activeCode} />
          <div className={styles.codeBlock} dangerouslySetInnerHTML={{ __html: activeSample.html }} />
        </Card>
      </section>
    </>
  );
}
