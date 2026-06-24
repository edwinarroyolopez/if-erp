import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay } from "./Modal";

type ConfirmModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  intent?: "primary" | "danger";
  supportingContent?: ReactNode;
  restoreFocusElement?: HTMLElement | null;
  closeOnOverlayClick?: boolean;
};

export function ConfirmModal({
  cancelLabel = "Cancelar",
  confirmLabel,
  description,
  intent = "primary",
  closeOnOverlayClick = false,
  onConfirm,
  onOpenChange,
  open,
  restoreFocusElement,
  supportingContent,
  title,
}: ConfirmModalProps) {
  return (
    <Modal closeOnOverlayClick={closeOnOverlayClick} onOpenChange={onOpenChange} open={open} restoreFocusElement={restoreFocusElement}>
      <ModalOverlay />
      <ModalContent size="sm">
        <ModalHeader action={<ModalCloseButton />} description={description} title={title} />
        <ModalBody>
          {supportingContent}
        </ModalBody>
        <ModalFooter>
          <Button onClick={() => onOpenChange(false)} variant="ghost">
            {cancelLabel}
          </Button>
          <Button onClick={onConfirm} variant={intent === "danger" ? "danger" : "primary"}>
            {confirmLabel}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
