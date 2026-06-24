import { useState } from "react";
import { FormField } from "@/components/forms/form-field";
import { InputGroup, InputPrefix, InputSuffix } from "@/components/forms/input-group";
import { SelectField } from "@/components/forms/select-field";
import { SelectionControl } from "@/components/forms/selection-control";
import { TextInput } from "@/components/forms/text-input";
import { TextareaField } from "@/components/forms/textarea-field";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import styles from "../DesignSystemPage.module.css";

export function FormsSection() {
  const [checked, setChecked] = useState(true);

  return (
    <>
      <section className={styles.section} id="form-primitives">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Form Primitives</div>
            <h2 className={styles.sectionTitle}>Arquitectura reusable para campos tecnicos y sobrios</h2>
            <p className={styles.sectionDescription}>Los controles productivos ya no dependen de clases locales del lab. `FormField`, `TextInput`, `TextareaField`, `SelectField` e `InputGroup` son shared.</p>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Label, hint, control y error" title="Field wrapper" />
            <CardBody className={styles.formGrid}>
              <FormField description="Visible para backlog, feedback y announcements." label="Titulo" required>
                <TextInput defaultValue="Refinar drag overlay del board" />
              </FormField>
              <FormField error="La estimacion debe ser un numero positivo." label="Estimate">
                <InputGroup state="invalid">
                  <TextInput defaultValue="-2" inputMode="numeric" />
                  <InputSuffix>pts</InputSuffix>
                </InputGroup>
              </FormField>
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Composicion flexible" title="Prefixes, suffixes y estados" />
            <CardBody className={styles.formGrid}>
              <FormField description="El prefijo y el sufijo no deben competir con el valor." label="Budget code">
                <InputGroup>
                  <InputPrefix>IF</InputPrefix>
                  <TextInput defaultValue="OPS-204" />
                  <InputSuffix>
                    <Badge tone="info">Synced</Badge>
                  </InputSuffix>
                </InputGroup>
              </FormField>
              <FormField label="Readonly field" success="Estado sincronizado con el proyecto actual.">
                <TextInput defaultValue="Mission Automation" readOnly />
              </FormField>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="inputs">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Inputs</div>
            <h2 className={styles.sectionTitle}>Default, filled, invalid, disabled, readonly y loading</h2>
          </div>
        </div>

        <div className={styles.subsectionGrid}>
          <Card>
            <CardHeader title="Default" />
            <CardBody className={styles.formGrid}>
              <FormField description="Placeholder sobrio, foco tecnico." label="Search label">
                <TextInput placeholder="Buscar por proyecto o cliente" />
              </FormField>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Filled + suffix" />
            <CardBody className={styles.formGrid}>
              <FormField description="Cuenta y metadata viven en el mismo control." label="Owner">
                <InputGroup>
                  <TextInput defaultValue="Edwin Arroyo" />
                  <InputSuffix>12/24</InputSuffix>
                </InputGroup>
              </FormField>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Loading / disabled" />
            <CardBody className={styles.formGrid}>
              <FormField description="Reduced motion conserva texto y estado." label="Syncing">
                <InputGroup loading>
                  <TextInput defaultValue="Mission backlog synced" readOnly />
                  <InputSuffix>Syncing</InputSuffix>
                </InputGroup>
              </FormField>
              <FormField label="Disabled">
                <TextInput defaultValue="Blocked by role" disabled />
              </FormField>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="textareas">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Textareas</div>
            <h2 className={styles.sectionTitle}>Contexto operativo sin parecer textarea generico</h2>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardBody className={styles.formGrid}>
              <FormField description="Explica alcance, dependencia o criterio de salida." label="Notas operativas">
                <TextareaField defaultValue="Outbox, auditoria y announcer accesible listos para QA." />
              </FormField>
            </CardBody>
          </Card>
          <Card>
            <CardBody className={styles.formGrid}>
              <FormField error="Agrega una nota legible para el siguiente turno." label="Invalid state">
                <TextareaField defaultValue="" placeholder="Que debe entender operaciones despues de este cambio" state="invalid" />
              </FormField>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="selects">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Selects</div>
            <h2 className={styles.sectionTitle}>Fallback nativo con identidad InflightOS</h2>
          </div>
        </div>

        <div className={styles.subsectionGrid}>
          <Card>
            <CardBody className={styles.formGrid}>
              <FormField description="Usado como fallback accesible del Scrum." label="Estado">
                <SelectField defaultValue="review">
                  <option value="backlog">Backlog</option>
                  <option value="todo">Todo</option>
                  <option value="inProgress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </SelectField>
              </FormField>
            </CardBody>
          </Card>
          <Card>
            <CardBody className={styles.formGrid}>
              <FormField error="Selecciona una prioridad valida para continuar." label="Prioridad">
                <SelectField defaultValue="" state="invalid">
                  <option value="">Selecciona una prioridad</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </SelectField>
              </FormField>
            </CardBody>
          </Card>
          <Card>
            <CardBody className={styles.formGrid}>
              <FormField label="Read only catalog">
                <SelectField defaultValue="ops" disabled>
                  <option value="ops">Inflight Ops</option>
                  <option value="delivery">Delivery</option>
                </SelectField>
              </FormField>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="selection-controls">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Selection controls</div>
            <h2 className={styles.sectionTitle}>Checkbox propio con estados checked, mixed, readonly y disabled</h2>
          </div>
        </div>

        <div className={styles.subsectionGrid}>
          <Card>
            <CardHeader description="Comportamiento reusable para filas completas y select all." title="SelectionControl" />
            <CardBody className={styles.formGrid}>
              <label className={styles.selectionDemoRow}>
                <SelectionControl checked={checked} onChange={setChecked} />
                <span>Interactive selection</span>
              </label>
              <label className={styles.selectionDemoRow}>
                <SelectionControl checked={false} indeterminate onChange={() => undefined} />
                <span>Indeterminate state</span>
              </label>
              <label className={styles.selectionDemoRow}>
                <SelectionControl checked readOnly />
                <span>Read only</span>
              </label>
              <label className={styles.selectionDemoRow}>
                <SelectionControl checked={false} disabled />
                <span>Disabled</span>
              </label>
            </CardBody>
          </Card>
        </div>
      </section>
    </>
  );
}
