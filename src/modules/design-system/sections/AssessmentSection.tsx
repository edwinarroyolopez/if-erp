"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InflightIcon } from "@/lib/design-system/icons";
import {
  aiCards,
  architectureInputNodes,
  architectureOutputNodes,
  assessmentCriteria,
  assessmentTabs,
  coreModules,
  entityCards,
  eventCards,
  flowSteps,
  risks,
  roadmapItems,
  strengths,
} from "@/modules/design-system/data/designSystemContent";
import styles from "../DesignSystemPage.module.css";

const tabSummaries: Record<string, string> = {
  review: "Strengths, risks y decision framing del MVP.",
  plan: "Roadmap 30/90/180/365 con gates por outcomes.",
  integration: "Arquitectura modular con event bus y adaptadores.",
  model: "Entidades relacionales con ownership explicito.",
  exercise: "Endpoint observable con Outbox e idempotencia.",
  eventdesign: "Contratos versionados y payload minimo.",
  aistrategy: "IA con baseline, owner y human-in-the-loop.",
  executive: "Sintesis de junta y north star metrics.",
};

export function AssessmentSection() {
  const [activeTab, setActiveTab] = useState<(typeof assessmentTabs)[number]["value"]>(assessmentTabs[0].value);

  return (
    <>
      <section className={styles.section} id="assessment-components">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Assessment</div>
            <h2 className={styles.sectionTitle}>Assessment layout, score card y section tabs</h2>
            <p className={styles.sectionDescription}>El layout principal del assessment conserva un panel de contenido a la izquierda y un score card sticky a la derecha.</p>
          </div>
        </div>

        <div className={styles.assessmentLayout}>
          <div>
            <SegmentedControl ariaLabel="Assessment tabs" items={assessmentTabs.map((item) => ({ value: item.value, label: item.label }))} onChange={setActiveTab} role="tablist" value={activeTab} />

            <div className={styles.panelCard}>
              <div className={styles.splitGrid}>
                <Card className={styles.listCard}>
                  <CardBody>
                    <h3 className={styles.listTitle}>5 fortalezas</h3>
                    <ol className={styles.numberList}>
                      {strengths.map(([title, description], index) => (
                        <li key={title}><span className={styles.numberPill}>{index + 1}</span><div><b>{title}</b><p>{description}</p></div></li>
                      ))}
                    </ol>
                  </CardBody>
                </Card>
                <Card className={styles.listCard}>
                  <CardBody>
                    <h3 className={styles.listTitle}>5 riesgos</h3>
                    <ol className={styles.numberList}>
                      {risks.map(([title, description], index) => (
                        <li key={title}><span className={styles.numberPill}>{index + 1}</span><div><b>{title}</b><p>{description}</p></div></li>
                      ))}
                    </ol>
                  </CardBody>
                </Card>
              </div>

              <Card className={styles.executiveCallout}>
                <CardBody>
                  <div className={styles.eyebrow}>Active panel</div>
                  <h3 className={styles.cardHeading}>{assessmentTabs.find((item) => item.value === activeTab)?.label}</h3>
                  <p className={styles.supportingText}>{tabSummaries[activeTab]}</p>
                  <div className={styles.componentRow}>
                    <Button iconStart={<InflightIcon name="play" size={14} />} size="sm" variant="primary">Run flow</Button>
                    <Badge tone="success">8/8 partes cubiertas</Badge>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>

          <aside className={styles.stickyScoreCard}>
            <Card>
              <CardBody>
                <div className={styles.eyebrow}>Cobertura de evaluacion</div>
                <ProgressRing label="/ 100 · demo" value={87} valueLabel="87" />
                <div className={styles.criteriaList}>
                  {assessmentCriteria.map((criterion) => (
                    <div className={styles.criteriaRow} key={criterion.label}>
                      <div className={styles.criteriaMeta}><span>{criterion.label}</span><small>{criterion.score}</small></div>
                      <ProgressBar label={criterion.label} tone="gradient" value={criterion.value} />
                    </div>
                  ))}
                </div>
                <div className={styles.scoreFooter}>
                  <Badge tone="success">8/8 partes cubiertas</Badge>
                  <p className={styles.supportingText}>Puntaje ilustrativo para visualizar la cobertura del prototipo convertido en sistema reusable.</p>
                </div>
              </CardBody>
            </Card>
          </aside>
        </div>
      </section>

      <section className={styles.section} id="roadmap">
        <div className={styles.sectionHeader}>
          <div><div className={styles.eyebrow}>Roadmap</div><h2 className={styles.sectionTitle}>Roadmap 30 / 90 / 180 / 365</h2></div>
        </div>
        <div className={styles.roadmapGrid}>
          {roadmapItems.map((item) => (
            <Card className={styles.roadCard} key={item.day}>
              <CardBody>
                <div className={styles.roadDay}>{item.day}</div>
                <h3 className={styles.cardHeading}>{item.title}</h3>
                <ul className={styles.roadList}>
                  {item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      <section className={styles.section} id="architecture-diagram">
        <div className={styles.sectionHeader}>
          <div><div className={styles.eyebrow}>Architecture</div><h2 className={styles.sectionTitle}>Architecture diagram, nodes y event bus</h2></div>
        </div>
        <Card>
          <CardBody className={styles.architectureScroller}>
            <div className={styles.architectureGrid}>
              <div className={styles.architectureColumn}>
                {architectureInputNodes.map(([title, description]) => <div className={styles.architectureNode} key={title}><b>{title}</b><span>{description}</span></div>)}
              </div>
              <div className={styles.architectureCore}>
                <div className={styles.architectureTitle}>
                  <div className={styles.logoMini}>IO</div>
                  <b>InflightOS Core</b>
                  <div className={styles.supportingText}>Modular monolith · Postgres · Outbox</div>
                </div>
                <div className={styles.coreModuleGrid}>
                  {coreModules.map(([title, description]) => <div className={styles.architectureNodePrimary} key={title}><b>{title}</b><span>{description}</span></div>)}
                </div>
                <div className={styles.eventBus}>EVENT BUS / QUEUES</div>
              </div>
              <div className={styles.architectureColumn}>
                {architectureOutputNodes.map(([title, description]) => <div className={styles.architectureNode} key={title}><b>{title}</b><span>{description}</span></div>)}
              </div>
            </div>
          </CardBody>
        </Card>
      </section>

      <section className={styles.section} id="flow">
        <div className={styles.sectionHeader}>
          <div><div className={styles.eyebrow}>Flow</div><h2 className={styles.sectionTitle}>Flow steps y value stream</h2></div>
        </div>
        <Card>
          <CardHeader action={<Badge tone="info">Event-driven</Badge>} description="La columna vertebral del MVP" title="Flujo operativo de punta a punta" />
          <CardBody className={styles.flowScroller}>
            <div className={styles.flowTrack}>
              {flowSteps.map(([title, description]) => <div className={styles.flowStep} key={title}><b>{title}</b><span>{description}</span></div>)}
            </div>
          </CardBody>
        </Card>
      </section>

      <section className={styles.section} id="data-model">
        <div className={styles.sectionHeader}>
          <div><div className={styles.eyebrow}>Data Model</div><h2 className={styles.sectionTitle}>Entity model y entity cards</h2></div>
        </div>
        <Card>
          <CardBody className={styles.entityScroller}>
            <div className={styles.entityGrid}>
              {entityCards.map((entity) => (
                <div className={entity.primary ? styles.entityCardPrimary : styles.entityCard} key={entity.title}>
                  <h3 className={styles.entityHeading}>{entity.title} <span>{entity.meta}</span></h3>
                  {entity.fields.map((field) => <code className={styles.entityField} key={field}>{field}</code>)}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </section>

      <section className={styles.section}>
        <Card>
          <CardBody className={styles.aiSplit}>
            <div className={styles.aiCard}><h3><Badge tone="success">Ahora</Badge> IA con valor inmediato</h3><ul>{aiCards.now.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div className={styles.aiCard}><h3><Badge tone="warning">Despues</Badge> IA que debe esperar</h3><ul>{aiCards.later.map((item) => <li key={item}>{item}</li>)}</ul></div>
          </CardBody>
        </Card>
      </section>

      <section className={styles.section}>
        <div className={styles.eventGrid}>
          {eventCards.map((eventCard) => (
            <div className={styles.eventCard} key={eventCard.title}>
              <h3>{eventCard.title}</h3>
              <p>{eventCard.description}</p>
              <div className={styles.eventMeta}>{eventCard.fields.map((field, index) => <Badge key={field} tone={index === 0 ? "info" : "neutral"}>{field}</Badge>)}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
