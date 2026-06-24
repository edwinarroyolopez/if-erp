import { Button } from "@/components/ui/button";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay } from "@/components/ui/modal";
import styles from "./AccessPage.module.css";

type UnsavedChangesDialogProps = {
  open: boolean;
  saving: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onContinueEditing: () => void;
  onDiscardChanges: () => void;
  onSaveAndContinue: () => void;
};

export function UnsavedChangesDialog({ error, onContinueEditing, onDiscardChanges, onOpenChange, onSaveAndContinue, open, saving }: UnsavedChangesDialogProps) {
  return (
    <Modal onOpenChange={onOpenChange} open={open}>
      <ModalOverlay />
      <ModalContent size="sm">
        <ModalHeader action={<ModalCloseButton />} description="Si cambias de contexto ahora, puedes perder el borrador actual." title="Tienes cambios sin guardar." />
        <ModalBody>
          <div className={styles.unsavedSupport}>
            <p>Elige como quieres continuar:</p>
            <ul>
              <li>Seguir editando para revisar tus cambios.</li>
              <li>Descartar cambios y continuar.</li>
              <li>Guardar y continuar sin perder el contexto.</li>
            </ul>
            {error ? <InlineFeedback compact title={error} tone="danger" /> : null}
          </div>
        </ModalBody>
        <ModalFooter>
          <Button disabled={saving} onClick={onContinueEditing} variant="ghost">
            Seguir editando
          </Button>
          <Button disabled={saving} onClick={onDiscardChanges} variant="secondary">
            Descartar cambios
          </Button>
          <Button disabled={saving} onClick={onSaveAndContinue} variant="primary">
            {saving ? "Guardando..." : "Guardar y continuar"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
