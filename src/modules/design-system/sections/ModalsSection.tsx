import type { MouseEvent } from "react";
import { useState } from "react";
import { FormField } from "@/components/forms/form-field";
import { TextInput } from "@/components/forms/text-input";
import { TextareaField } from "@/components/forms/textarea-field";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmModal, FormModal, Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay } from "@/components/ui/modal";
import styles from "../DesignSystemPage.module.css";

type ModalsSectionProps = {
  onShowToast: (title: string, text: string, tone?: "info" | "success" | "warning" | "danger") => void;
};

export function ModalsSection({ onShowToast }: ModalsSectionProps) {
  const [activeModal, setActiveModal] = useState<null | "basic" | "confirm" | "danger" | "form" | "scrollable">(null);
  const [restoreFocusElement, setRestoreFocusElement] = useState<HTMLElement | null>(null);

  const openModal = (modal: NonNullable<typeof activeModal>) => (event: MouseEvent<HTMLButtonElement>) => {
    setRestoreFocusElement(event.currentTarget);
    setActiveModal(modal);
  };

  return (
    <section className={styles.section} id="modals">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>Modals</div>
          <h2 className={styles.sectionTitle}>Dialogos accesibles para confirmar, editar y crear</h2>
          <p className={styles.sectionDescription}>La referencia de `clarity` confirma el patron: overlay claro, cierre con Escape, restore focus y contenido reusable sin dependencias externas nuevas.</p>
        </div>
      </div>

      <div className={styles.foundationGrid}>
        <Card>
          <CardHeader description="Todas las variantes requeridas viven sobre la misma primitive" title="Live examples" />
          <CardBody className={styles.componentRow}>
            <Button onClick={openModal("basic")} variant="primary">Basic modal</Button>
            <Button onClick={openModal("confirm")} variant="secondary">Confirmation modal</Button>
            <Button onClick={openModal("danger")} variant="danger">Danger confirmation</Button>
            <Button onClick={openModal("form")} variant="secondary">Form modal</Button>
            <Button onClick={openModal("scrollable")} variant="ghost">Large / scrollable modal</Button>
          </CardBody>
        </Card>
        <Card>
          <CardHeader description="Comportamiento esperado" title="Interaction rules" />
          <CardBody className={styles.guidanceList}>
            <div>Focus trap, restore focus y <code>role=&quot;dialog&quot;</code> dentro de la primitive.</div>
            <div>Overlay click cierra solo cuando la accion no es destructiva ni ambigua.</div>
            <div>Soporte responsive con modal centrado en desktop y sheet comodo en mobile.</div>
          </CardBody>
        </Card>
      </div>

      <Modal onOpenChange={(open) => setActiveModal(open ? "basic" : null)} open={activeModal === "basic"} restoreFocusElement={restoreFocusElement}>
        <ModalOverlay />
        <ModalContent size="md">
          <ModalHeader action={<ModalCloseButton />} description="Modal base para explicaciones, previews o acciones no destructivas." title="Basic modal" />
          <ModalBody>
            <p className={styles.supportingText}>El componente `Modal` expone `ModalOverlay`, `ModalContent`, `ModalHeader`, `ModalBody`, `ModalFooter` y `ModalCloseButton` para no acoplar el layout a un solo caso.</p>
          </ModalBody>
          <ModalFooter>
            <Button onClick={() => setActiveModal(null)} variant="ghost">Cerrar</Button>
            <Button onClick={() => { setActiveModal(null); onShowToast("Modal cerrado", "La accion principal del ejemplo quedo confirmada."); }} variant="primary">Entendido</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <ConfirmModal
        cancelLabel="Seguir revisando"
        confirmLabel="Confirmar"
        description="Usa esta variante para confirmar acciones importantes sin perder el contexto actual."
        onConfirm={() => {
          setActiveModal(null);
          onShowToast("Confirmacion lista", "El flujo confirmo la accion principal.");
        }}
        onOpenChange={(open) => setActiveModal(open ? "confirm" : null)}
        open={activeModal === "confirm"}
        restoreFocusElement={restoreFocusElement}
        title="Confirmation modal"
      />

      <ConfirmModal
        confirmLabel="Eliminar card"
        description="La variante de peligro mantiene el mismo patron de accesibilidad pero cambia el tono de la accion primaria."
        intent="danger"
        onConfirm={() => {
          setActiveModal(null);
          onShowToast("Confirmacion de peligro", "La accion destructiva quedo validada en la demo.");
        }}
        onOpenChange={(open) => setActiveModal(open ? "danger" : null)}
        open={activeModal === "danger"}
        restoreFocusElement={restoreFocusElement}
        supportingContent={<p className={styles.supportingText}>Ideal para borrar cards, cerrar un sprint o invalidar un lote cuando ya no hay vuelta atras.</p>}
        title="Danger confirmation modal"
      />

      <FormModal
        closeOnOverlayClick={false}
        description="La primitive tambien soporta formularios cortos y footers controlados por el consumidor."
        footer={
          <>
            <Button onClick={() => setActiveModal(null)} variant="ghost">Cancelar</Button>
            <Button onClick={() => { setActiveModal(null); onShowToast("Cambios guardados", "El formulario del modal se proceso correctamente."); }} variant="primary">Guardar cambios</Button>
          </>
        }
        onOpenChange={(open) => setActiveModal(open ? "form" : null)}
        open={activeModal === "form"}
        restoreFocusElement={restoreFocusElement}
        title="Form modal"
      >
        <div className={styles.formGrid}>
          <FormField description="Nombre visible para stakeholders y handoff operacional." label="Nombre del tablero">
            <TextInput defaultValue="Scrum operativo" />
          </FormField>
          <FormField description="Owner o responsable actual del tablero." label="Responsable">
            <TextInput defaultValue="Edwin Arroyo" />
          </FormField>
          <FormField description="Explica el alcance del ajuste antes de guardar cambios." label="Descripcion">
            <TextareaField defaultValue="Ajustar el board demo para separar proyectos, estados y feedback visible." rows={4} />
          </FormField>
        </div>
      </FormModal>

      <FormModal
        closeOnOverlayClick={false}
        description="Contenido largo con scroll interno controlado y layout ancho para documentacion tecnica o tareas complejas."
        footer={
          <Button onClick={() => setActiveModal(null)} variant="primary">Cerrar ejemplo</Button>
        }
        onOpenChange={(open) => setActiveModal(open ? "scrollable" : null)}
        open={activeModal === "scrollable"}
        restoreFocusElement={restoreFocusElement}
        scrollable
        size="lg"
        title="Large / scrollable modal"
      >
        <div className={styles.guidanceList}>
          {Array.from({ length: 10 }, (_, index) => (
            <p className={styles.supportingText} key={index}>
              Bloque {index + 1}. Este modal demuestra que el body puede crecer sin perder header, footer, foco ni legibilidad en mobile.
            </p>
          ))}
        </div>
      </FormModal>
    </section>
  );
}
