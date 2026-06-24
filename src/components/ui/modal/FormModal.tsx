import type { ReactNode, RefObject } from "react";
import { Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay } from "./Modal";

type FormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  scrollable?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocusElement?: HTMLElement | null;
  closeOnOverlayClick?: boolean;
};

export function FormModal({
  children,
  description,
  footer,
  initialFocusRef,
  closeOnOverlayClick = false,
  onOpenChange,
  open,
  restoreFocusElement,
  scrollable = false,
  size = "md",
  title,
}: FormModalProps) {
  return (
    <Modal closeOnOverlayClick={closeOnOverlayClick} initialFocusRef={initialFocusRef} onOpenChange={onOpenChange} open={open} restoreFocusElement={restoreFocusElement}>
      <ModalOverlay />
      <ModalContent scrollable={scrollable} size={size}>
        <ModalHeader action={<ModalCloseButton />} description={description} title={title} />
        <ModalBody>{children}</ModalBody>
        <ModalFooter>{footer}</ModalFooter>
      </ModalContent>
    </Modal>
  );
}
