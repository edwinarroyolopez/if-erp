"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { FormField } from "@/components/forms/form-field";
import { TextInput } from "@/components/forms/text-input";
import { BrandBlock } from "@/components/layout/brand-block";
import { getReasonCodeCopy, getReasonCodeRequestId } from "@/lib/errors/reason-code-copy";
import { useBootstrapOrganizationMutation } from "@/modules/organizations/organizations.hooks";
import styles from "./OrganizationSetupForm.module.css";

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

export function OrganizationSetupForm() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement | null>(null);
  const keyRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const mutation = useBootstrapOrganizationMutation();
  const keyPreview = useMemo(() => slugify(key || name), [key, name]);

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardBody className={styles.body}>
          <BrandBlock subtitle="Organization bootstrap" />

          <div className={styles.copy}>
            <h1>Configura tu organizacion activa</h1>
            <p>Antes de entrar al shell operativo, necesitamos el contexto base de tu primera organizacion.</p>
          </div>

          {(validationError || mutation.isError) ? (
            <InlineFeedback
              description={getReasonCodeRequestId(mutation.error) ? `Request ID: ${getReasonCodeRequestId(mutation.error)}` : undefined}
              role="alert"
              title={validationError ?? getReasonCodeCopy(mutation.error, "No pudimos crear la organizacion.")}
              tone="danger"
            />
          ) : null}

          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              setValidationError(null);

              if (!name.trim()) {
                setValidationError("Ingresa el nombre de la organizacion.");
                nameRef.current?.focus();
                return;
              }

              const normalizedKey = slugify(key || name);
              if (normalizedKey.length < 3) {
                setValidationError("La key debe tener al menos 3 caracteres validos.");
                keyRef.current?.focus();
                return;
              }

              mutation.mutate(
                {
                  name: name.trim(),
                  key: normalizedKey,
                },
                {
                  onSuccess: () => {
                    router.replace("/dashboard");
                  },
                },
              );
            }}
          >
            <FormField error={validationError && !name.trim() ? validationError : undefined} label="Nombre" required>
              <TextInput onChange={(event) => setName(event.target.value)} ref={nameRef} value={name} />
            </FormField>

            <FormField description={`Preview: ${keyPreview || "tu-organizacion"}`} error={validationError && name.trim() ? validationError : undefined} label="Key / slug" required>
              <TextInput onChange={(event) => setKey(event.target.value)} ref={keyRef} value={key} />
            </FormField>

            <Button disabled={mutation.isPending} type="submit" variant="primary">
              {mutation.isPending ? "Creando organizacion..." : "Crear organizacion"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
