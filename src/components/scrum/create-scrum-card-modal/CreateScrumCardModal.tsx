"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import type { ScrumPriority, ScrumProject, ScrumStatus } from "@/components/scrum/types";
import { SCRUM_STATUS_OPTIONS } from "@/components/scrum/types";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/modal";
import styles from "./CreateScrumCardModal.module.css";

export type CreateScrumCardInput = {
  title: string;
  description?: string;
  status: ScrumStatus;
  priority: ScrumPriority;
  owner?: string;
  estimate?: number;
};

type FieldErrors = {
  title?: string;
  estimate?: string;
};

type CreateScrumCardModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ScrumProject | null;
  onCreate: (input: CreateScrumCardInput) => void;
  onValidationError?: (message: string) => void;
};

const initialState = {
  title: "",
  description: "",
  status: "backlog" as ScrumStatus,
  priority: "medium" as ScrumPriority,
  owner: "",
  estimate: "",
};

export function CreateScrumCardModal({ onCreate, onOpenChange, onValidationError, open, project }: CreateScrumCardModalProps) {
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const titleRef = useRef<HTMLInputElement | null>(null);

  const resetForm = () => {
    setForm(initialState);
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  if (!project) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FieldErrors = {};
    const title = form.title.trim();
    const estimateValue = form.estimate.trim();

    if (!title) {
      nextErrors.title = "El titulo es obligatorio.";
    }

    if (estimateValue) {
      const numericEstimate = Number(estimateValue);
      if (!Number.isFinite(numericEstimate) || numericEstimate <= 0) {
        nextErrors.estimate = "El estimate debe ser un numero positivo.";
      }
    }

    if (nextErrors.title || nextErrors.estimate) {
      setErrors(nextErrors);
      onValidationError?.("Revisa los campos requeridos antes de crear la card.");
      return;
    }

    onCreate({
      description: form.description.trim() || undefined,
      estimate: estimateValue ? Number(estimateValue) : undefined,
      owner: form.owner.trim() || undefined,
      priority: form.priority,
      status: form.status,
      title,
    });

    resetForm();
    onOpenChange(false);
  };

  return (
    <FormModal
      description={`Crear una card nueva para ${project.name}.`}
      footer={
        <>
          <Button onClick={handleClose} variant="ghost">
            Cancelar
          </Button>
          <Button form="create-scrum-card-form" type="submit" variant="primary">
            Guardar card
          </Button>
        </>
      }
      initialFocusRef={titleRef}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          onOpenChange(true);
          return;
        }

        handleClose();
      }}
      open={open}
      title="Nueva Scrum card"
    >
      <form className={styles.form} id="create-scrum-card-form" onSubmit={handleSubmit}>
        <label className={styles.field}>
          <span>Titulo</span>
          <input
            className={styles.control}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            ref={titleRef}
            value={form.title}
          />
          {errors.title ? <small className={styles.error}>{errors.title}</small> : null}
        </label>

        <label className={styles.field}>
          <span>Descripcion</span>
          <textarea
            className={styles.control}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            rows={4}
            value={form.description}
          />
        </label>

        <div className={styles.row}>
          <label className={styles.field}>
            <span>Estado</span>
            <select className={styles.control} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as ScrumStatus }))} value={form.status}>
              {SCRUM_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span>Prioridad</span>
            <select className={styles.control} onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value as ScrumPriority }))} value={form.priority}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>

        <div className={styles.row}>
          <label className={styles.field}>
            <span>Owner</span>
            <input className={styles.control} onChange={(event) => setForm((current) => ({ ...current, owner: event.target.value }))} value={form.owner} />
          </label>

          <label className={styles.field}>
            <span>Estimate</span>
            <input
              className={styles.control}
              inputMode="numeric"
              onChange={(event) => setForm((current) => ({ ...current, estimate: event.target.value }))}
              value={form.estimate}
            />
            {errors.estimate ? <small className={styles.error}>{errors.estimate}</small> : null}
          </label>
        </div>
      </form>
    </FormModal>
  );
}
