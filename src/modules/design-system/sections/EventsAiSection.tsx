import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { aiCards, eventCards } from "@/modules/design-system/data/designSystemContent";
import styles from "../DesignSystemPage.module.css";

const eventPreviews = {
  "MissionCompleted.v1": `{ "eventId": "evt_01", "missionId": "MIS-1042",\n  "projectId": "PRJ-017", "completedBy": "usr-pilot-018",\n  "occurredAt": "2026-06-23T20:02:12Z" }`,
  "MediaIngested.v1": `{ "eventId": "evt_02", "mediaBatchId": "MB-8821",\n  "missionId": "MIS-1042", "assetCount": 216,\n  "manifestChecksum": "sha256:..." }`,
  "SampleApproved.v1": `{ "eventId": "evt_03", "sampleId": "SMP-091",\n  "mediaBatchId": "MB-8821", "approvedBy": "client-44",\n  "styleVersion": 3 }`,
  "InvoiceRequested.v1": `{ "eventId": "evt_04", "projectId": "PRJ-017",\n  "milestoneId": "MS-06", "amount": 18000,\n  "currency": "USD", "legalEntityId": "LE-US-001" }`,
} as const;

export function EventsAiSection() {
  return (
    <>
      <section className={styles.section} id="events">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Events</div>
            <h2 className={styles.sectionTitle}>Event cards, previews y failure handling</h2>
          </div>
        </div>
        <div className={styles.eventGrid}>
          {eventCards.map((eventCard) => (
            <div className={styles.eventCard} key={eventCard.title}>
              <h3>{eventCard.title}</h3>
              <p>{eventCard.description}</p>
              <div className={styles.eventMeta}>
                {eventCard.fields.map((field, index) => <Badge key={field} tone={index === 0 ? "info" : "neutral"}>{field}</Badge>)}
              </div>
              <pre className={styles.requestPreview}>{eventPreviews[eventCard.title as keyof typeof eventPreviews]}</pre>
            </div>
          ))}
        </div>
        <Card>
          <CardHeader description="La operacion no depende de un request sincrono largo" title="Failure handling" />
          <div className={styles.tableWrap}>
            <table className={styles.dataTable}>
              <thead><tr><th>Riesgo</th><th>Control</th><th>Observabilidad</th><th>Recuperacion</th></tr></thead>
              <tbody>
                <tr><td>Evento duplicado</td><td>eventId + consumer inbox</td><td>duplicate_counter</td><td>No-op seguro</td></tr>
                <tr><td>Consumer caido</td><td>Retry exponencial</td><td>queue_lag_seconds</td><td>DLQ + replay</td></tr>
                <tr><td>Timeout motor imagen</td><td>Circuit breaker</td><td>automation_latency</td><td>Reintento asincrono</td></tr>
                <tr><td>Payload incompatible</td><td>Schema + version</td><td>contract_errors</td><td>Quarantine</td></tr>
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <section className={styles.section} id="ai-cards">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>AI Cards</div>
            <h2 className={styles.sectionTitle}>Split cards para decision de capacidad IA</h2>
          </div>
        </div>
        <div className={styles.aiSplit}>
          <div className={styles.aiCard}><h3><Badge tone="success">Implementar primero</Badge></h3><ul>{aiCards.now.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div className={styles.aiCard}><h3><Badge tone="warning">No implementar aun</Badge></h3><ul>{aiCards.later.map((item) => <li key={item}>{item}</li>)}</ul></div>
        </div>
      </section>
    </>
  );
}
