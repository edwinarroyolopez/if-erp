"use client";

import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, RefObject } from "react";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { InflightIcon } from "@/lib/design-system/icons";
import { cn } from "@/lib/design-system/utils";
import styles from "./Modal.module.css";

type ModalContextValue = {
  close: () => void;
  titleId: string;
  descriptionId: string;
  hasDescription: boolean;
  setHasDescription: (hasDescription: boolean) => void;
  setContentElement: (node: HTMLDivElement | null) => void;
  closeOnOverlayClick: boolean;
};

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  closeOnOverlayClick?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocusElement?: HTMLElement | null;
};

type ModalContentProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  scrollable?: boolean;
};

const ModalContext = createContext<ModalContextValue | null>(null);

export function Modal({
  children,
  closeOnOverlayClick = true,
  initialFocusRef,
  onOpenChange,
  open,
  restoreFocusElement,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [hasDescription, setHasDescription] = useState(false);
  const setContentElement = (node: HTMLDivElement | null) => {
    contentRef.current = node;
  };

  useEffect(() => {
    if (!open || typeof document === "undefined") {
      return;
    }

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const restoreTarget = restoreFocusElement;
    document.body.style.overflow = "hidden";

    const focusTarget = () => {
      const container = contentRef.current;
      const next = initialFocusRef?.current ?? getFocusableElements(container)[0] ?? container;
      next?.focus();
    };

    const frame = window.requestAnimationFrame(focusTarget);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onOpenChange(false);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusables = getFocusableElements(contentRef.current);
      if (!focusables.length) {
        event.preventDefault();
        contentRef.current?.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      const focusTarget = restoreTarget ?? previousFocusRef.current;
      focusTarget?.focus();
    };
  }, [initialFocusRef, onOpenChange, open, restoreFocusElement]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <ModalContext.Provider
        value={{
          close: () => onOpenChange(false),
          closeOnOverlayClick,
          descriptionId,
          hasDescription,
          setHasDescription,
          setContentElement,
          titleId,
        }}
    >
      <div className={styles.viewport}>
        {children}
      </div>
    </ModalContext.Provider>,
    document.body,
  );
}

export function ModalOverlay({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const context = useModalContext();

  return (
    <div
      className={cn(styles.overlay, className)}
      onClick={() => {
        if (context.closeOnOverlayClick) {
          context.close();
        }
      }}
      {...props}
    />
  );
}

export function ModalContent({ children, className, scrollable = false, size = "md", ...props }: ModalContentProps) {
  const { descriptionId, hasDescription, setContentElement, titleId } = useModalContext();
  const describedBy = props["aria-describedby"] ?? (hasDescription ? descriptionId : undefined);

  return (
    <div
      aria-describedby={describedBy}
      aria-labelledby={titleId}
      aria-modal="true"
      className={cn(styles.content, className)}
      data-scrollable={scrollable}
      data-size={size}
      ref={setContentElement}
      role="dialog"
      tabIndex={-1}
      {...props}
    >
      {children}
    </div>
  );
}

export function ModalHeader({ action, description, title }: { title: string; description?: string; action?: ReactNode }) {
  const { descriptionId, setHasDescription, titleId } = useModalContext();

  useEffect(() => {
    setHasDescription(Boolean(description));

    return () => setHasDescription(false);
  }, [description, setHasDescription]);

  return (
    <div className={styles.header}>
      <div className={styles.headerCopy}>
        <h2 className={styles.title} id={titleId}>
          {title}
        </h2>
        {description ? <p className={styles.description} id={descriptionId}>{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function ModalBody({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.body, className)} {...props}>
      {children}
    </div>
  );
}

export function ModalFooter({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(styles.footer, className)} {...props}>
      {children}
    </div>
  );
}

export function ModalCloseButton({ className, onClick, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const context = useModalContext();

  return (
    <button
      aria-label="Cerrar modal"
      className={cn(styles.closeButton, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          context.close();
        }
      }}
      type={type}
      {...props}
    >
      <InflightIcon name="close" size={18} />
    </button>
  );
}

function useModalContext() {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error("Modal components must be used inside Modal.");
  }

  return context;
}

function getFocusableElements(container: HTMLElement | null) {
  if (!container) {
    return [] as HTMLElement[];
  }

  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute("disabled") && element.getAttribute("aria-hidden") !== "true");
}
