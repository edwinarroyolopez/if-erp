"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { FormField } from "@/components/forms/form-field";
import { InputGroup, InputSuffix } from "@/components/forms/input-group";
import { SelectField } from "@/components/forms/select-field";
import { TextInput } from "@/components/forms/text-input";
import { TextareaField } from "@/components/forms/textarea-field";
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

const createScrumCardFormId = "create-scrum-card-form";

export function CreateScrumCardModal({ onCreate, onOpenChange, onValidationError, open, project }: CreateScrumCardModalProps) {
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const titleRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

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

  const submitCard = () => {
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitCard();
  };

  const handleSave = () => {
    submitCard();
  };

  return (
    <FormModal
      description={`Crear una card nueva para ${project.name}.`}
      footer={
        <>
          <Button onClick={handleClose} variant="ghost">
            Cancelar
          </Button>
          <Button onClick={handleSave} type="submit" variant="primary">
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
      <form className={styles.form} id={createScrumCardFormId} ref={formRef} onSubmit={handleSubmit}>
        <FormField description="Nombre corto para escanear backlog y drop feedback." error={errors.title} label="Titulo" required>
          <TextInput onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Ej. Confirmar handoff con operaciones" ref={titleRef} value={form.title} />
        </FormField>

        <FormField description="Contexto breve para entender la tarea sin abrir otra surface." label="Descripcion">
          <TextareaField onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Notas, alcance, dependencia o criterio de salida." rows={4} value={form.description} />
        </FormField>

        <div className={styles.row}>
          <FormField label="Estado">
            <SelectField onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as ScrumStatus }))} value={form.status}>
              {SCRUM_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectField>
          </FormField>

          <FormField label="Prioridad">
            <SelectField onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value as ScrumPriority }))} value={form.priority}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </SelectField>
          </FormField>
        </div>

        <div className={styles.row}>
          <FormField description="Puede quedar vacio si la asignacion aun no existe." label="Owner">
            <TextInput onChange={(event) => setForm((current) => ({ ...current, owner: event.target.value }))} placeholder="Equipo o responsable" value={form.owner} />
          </FormField>

          <FormField error={errors.estimate} label="Estimate">
            <InputGroup>
              <TextInput inputMode="numeric" onChange={(event) => setForm((current) => ({ ...current, estimate: event.target.value }))} placeholder="3" value={form.estimate} />
              <InputSuffix>pts</InputSuffix>
            </InputGroup>
          </FormField>
        </div>
      </form>
    </FormModal>
  );
}
