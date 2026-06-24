import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/modal";
import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
import { TextInput } from "@/components/forms/text-input";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import type { AccessPermission, AccessRole } from "@/services/api/api-contracts";
import { useAssignPermissionsMutation, useCreateRoleMutation } from "@/modules/administration/access.hooks";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { RolePermissionEditor } from "./RolePermissionEditor";
import { toRoleKeyCandidate, validateRoleKey } from "./access-page.utils";
import styles from "./AccessPage.module.css";

type InitialPermissionMode = "none" | "copy" | "select";

type RoleCreationFeedback = {
  tone: "success" | "warning";
  title: string;
  description?: string;
};

type CreateRoleModalProps = {
  open: boolean;
  organizationId: string;
  permissions: AccessPermission[];
  restoreFocusElement?: HTMLElement | null;
  roles: AccessRole[];
  onCreated: (payload: { roleId: string; feedback: RoleCreationFeedback }) => Promise<void> | void;
  onOpenChange: (open: boolean) => void;
};

export function CreateRoleModal({ onCreated, onOpenChange, open, organizationId, permissions, restoreFocusElement, roles }: CreateRoleModalProps) {
  const createRoleMutation = useCreateRoleMutation(organizationId);
  const assignPermissionsMutation = useAssignPermissionsMutation(organizationId);
  const initialFocusRef = useRef<HTMLInputElement | null>(null);
  const [roleName, setRoleName] = useState("");
  const [roleKeyDraft, setRoleKeyDraft] = useState("");
  const [keyTouched, setKeyTouched] = useState(false);
  const [showAdvancedKey, setShowAdvancedKey] = useState(false);
  const [mode, setMode] = useState<InitialPermissionMode>("none");
  const [copySourceRoleId, setCopySourceRoleId] = useState("");
  const [selectedPermissionKeys, setSelectedPermissionKeys] = useState<string[]>([]);

  const generatedKey = useMemo(() => toRoleKeyCandidate(roleName), [roleName]);
  const roleKey = keyTouched ? roleKeyDraft : generatedKey;
  const keyError = validateRoleKey(roleKey);
  const copySourceRole = roles.find((role) => role.id === copySourceRoleId);
  const resolvedInitialPermissionKeys = mode === "copy" ? copySourceRole?.permissionKeys ?? [] : mode === "select" ? selectedPermissionKeys : [];

  return (
    <FormModal
      description="Crea un rol y define su cobertura inicial sin salir de esta pantalla."
      footer={
        <>
          <Button disabled={createRoleMutation.isPending || assignPermissionsMutation.isPending} onClick={() => onOpenChange(false)} variant="ghost">
            Cancelar
          </Button>
          <Button
            disabled={
              createRoleMutation.isPending ||
              assignPermissionsMutation.isPending ||
              !roleName.trim() ||
              Boolean(keyError) ||
              (mode === "copy" && !copySourceRoleId)
            }
            onClick={() => {
              const trimmedRoleName = roleName.trim();
              const trimmedRoleKey = roleKey.trim();
              if (!trimmedRoleName || validateRoleKey(trimmedRoleKey)) {
                return;
              }

              createRoleMutation.mutate(
                {
                  organizationId,
                  key: trimmedRoleKey,
                  name: trimmedRoleName,
                },
                {
                  onError: () => undefined,
                  onSuccess: async (createdRole) => {
                    if (resolvedInitialPermissionKeys.length === 0) {
                      await onCreated({
                        roleId: createdRole.id,
                        feedback: {
                          tone: "success",
                          title: "Rol creado",
                          description: "El rol se creo correctamente y quedo listo para editarse.",
                        },
                      });
                      onOpenChange(false);
                      return;
                    }

                    assignPermissionsMutation.mutate(
                      {
                        roleId: createdRole.id,
                        permissionKeys: resolvedInitialPermissionKeys,
                      },
                      {
                        onError: async () => {
                          await onCreated({
                            roleId: createdRole.id,
                            feedback: {
                              tone: "warning",
                              title: "El rol fue creado, pero sus permisos no pudieron guardarse.",
                              description: "Puedes revisar el rol y reintentar la configuracion de permisos desde esta misma pantalla.",
                            },
                          });
                          onOpenChange(false);
                        },
                        onSuccess: async () => {
                          await onCreated({
                            roleId: createdRole.id,
                            feedback: {
                              tone: "success",
                              title: "Rol creado",
                              description: "El rol y sus permisos iniciales se guardaron correctamente.",
                            },
                          });
                          onOpenChange(false);
                        },
                      },
                    );
                  },
                },
              );
            }}
            variant="primary"
          >
            {createRoleMutation.isPending || assignPermissionsMutation.isPending ? "Creando..." : "Crear rol"}
          </Button>
        </>
      }
      initialFocusRef={initialFocusRef}
      onOpenChange={onOpenChange}
      open={open}
      restoreFocusElement={restoreFocusElement}
      scrollable
      size="lg"
      title="Nuevo rol"
    >
      <div className={styles.modalBody}>
        {createRoleMutation.isError ? <InlineFeedback compact title={getReasonCodeCopy(createRoleMutation.error, "No pudimos crear el rol.")} tone="danger" /> : null}
        {assignPermissionsMutation.isError ? <InlineFeedback compact title={getReasonCodeCopy(assignPermissionsMutation.error, "No pudimos guardar los permisos iniciales.")} tone="danger" /> : null}

        <section className={styles.modalSection}>
          <div className={styles.modalSectionHeader}>
            <h4>Paso 1. Nombre e identidad</h4>
            <p>Define el nombre visible del rol. La key se genera automaticamente y puedes ajustarla antes de crear.</p>
          </div>

          <FormField label="Nombre del rol" required>
            <TextInput onChange={(event) => setRoleName(event.target.value)} ref={initialFocusRef} value={roleName} />
          </FormField>

          <div className={styles.modalSectionHeader}>
            <p>
              Key sugerida: <code className={styles.roleKey}>{roleKey || generatedKey || "SIN_KEY"}</code>
            </p>
            <button
              aria-controls="access-role-key-input"
              aria-expanded={showAdvancedKey}
              className={styles.advancedToggle}
              onClick={() => setShowAdvancedKey((current) => !current)}
              type="button"
            >
              {showAdvancedKey ? "Ocultar opciones avanzadas" : "Editar key"}
            </button>
          </div>

          {showAdvancedKey ? (
            <FormField error={keyError ?? undefined} label="Key" required>
              <TextInput
                id="access-role-key-input"
                onChange={(event) => {
                  setRoleKeyDraft(event.target.value.toUpperCase());
                  setKeyTouched(true);
                }}
                value={roleKey}
              />
            </FormField>
          ) : null}
        </section>

        <section className={styles.modalSection}>
          <div className={styles.modalSectionHeader}>
            <h4>Paso 2. Permisos iniciales</h4>
            <p>Elige si el rol nace vacio, copia otro rol existente o se configura manualmente desde ahora.</p>
          </div>

            <div className={styles.optionGrid}>
              {[
              {
                value: "none" as const,
                title: "Sin permisos iniciales",
                description: "Crea el rol y configuralo despues desde el editor principal.",
              },
              {
                value: "copy" as const,
                title: "Copiar permisos de otro rol",
                description: "Usa la cobertura actual de un rol existente como punto de partida.",
              },
              {
                value: "select" as const,
                title: "Seleccionar permisos",
                description: "Define la cobertura inicial del rol desde este mismo flujo.",
              },
              ].map((option) => (
                <button
                  aria-pressed={mode === option.value}
                  className={styles.optionCard}
                  data-selected={mode === option.value}
                  key={option.value}
                  onClick={() => setMode(option.value)}
                  type="button"
              >
                <strong>{option.title}</strong>
                <p>{option.description}</p>
              </button>
            ))}
          </div>

          {mode === "copy" ? (
            <FormField label="Rol de origen" required>
              <SelectField onChange={(event) => setCopySourceRoleId(event.target.value)} value={copySourceRoleId}>
                <option value="">Selecciona un rol</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </SelectField>
            </FormField>
          ) : null}

          {mode === "select" ? (
            <RolePermissionEditor onChange={setSelectedPermissionKeys} permissions={permissions} selectedPermissionKeys={selectedPermissionKeys} />
          ) : null}
        </section>
      </div>
    </FormModal>
  );
}
