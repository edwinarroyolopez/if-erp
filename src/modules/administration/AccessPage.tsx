"use client";

import { useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
import { TextInput } from "@/components/forms/text-input";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { FormModal } from "@/components/ui/modal";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { accessScopeTypeSchema } from "@/services/api/api-contracts";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useProjects } from "@/modules/projects/projects.hooks";
import {
  useAccessAssignments,
  useAccessPermissions,
  useAccessRoles,
  useAccessUsers,
  useAssignPermissionsMutation,
  useCreateRoleAssignmentMutation,
  useCreateRoleMutation,
} from "./access.hooks";
import type { AccessPermission, AccessUser, AccessScopeType } from "@/services/api/api-contracts";

export function AccessPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";

  const permissionsQuery = useAccessPermissions(Boolean(organizationId));
  const rolesQuery = useAccessRoles(organizationId, Boolean(organizationId));
  const assignmentsQuery = useAccessAssignments(organizationId, Boolean(organizationId));
  const [principalSearch, setPrincipalSearch] = useState("");
  const usersQuery = useAccessUsers(organizationId, principalSearch, Boolean(organizationId));

  const createRoleMutation = useCreateRoleMutation(organizationId);
  const assignPermissionsMutation = useAssignPermissionsMutation(organizationId);
  const createAssignmentMutation = useCreateRoleAssignmentMutation(organizationId);

  const projectsQuery = useProjects(organizationId, Boolean(organizationId));

  const roles = useMemo(() => rolesQuery.data?.items ?? [], [rolesQuery.data]);
  const permissions = useMemo(() => permissionsQuery.data?.items ?? [], [permissionsQuery.data]);
  const assignments = useMemo(() => assignmentsQuery.data?.items ?? [], [assignmentsQuery.data]);
  const users = useMemo(() => usersQuery.data?.items ?? [], [usersQuery.data]);
  const projects = useMemo(() => projectsQuery.data?.items ?? [], [projectsQuery.data]);

  const [createOpen, setCreateOpen] = useState(false);
  const [roleKey, setRoleKey] = useState("");
  const [roleName, setRoleName] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedPrincipalId, setSelectedPrincipalId] = useState("");
  const [selectedAssignmentRoleId, setSelectedAssignmentRoleId] = useState("");
  const [selectedScopeType, setSelectedScopeType] = useState<AccessScopeType>("ORGANIZATION");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [rolePermissionDrafts, setRolePermissionDrafts] = useState<Record<string, string[]>>({});

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const resolvedRoleId = useMemo(() => {
    if (selectedRoleId && roles.some((role) => role.id === selectedRoleId)) {
      return selectedRoleId;
    }

    return roles[0]?.id ?? "";
  }, [roles, selectedRoleId]);

  const selectedRole = useMemo(() => roles.find((role) => role.id === resolvedRoleId), [roles, resolvedRoleId]);

  const selectedPermissionKeys = useMemo(() => {
    if (!selectedRole) {
      return [] as string[];
    }

    return rolePermissionDrafts[selectedRole.id] ?? selectedRole.permissionKeys;
  }, [rolePermissionDrafts, selectedRole]);

  const resolvedAssignmentRoleId = useMemo(() => {
    if (selectedAssignmentRoleId && roles.some((role) => role.id === selectedAssignmentRoleId)) {
      return selectedAssignmentRoleId;
    }

    return roles[0]?.id ?? "";
  }, [roles, selectedAssignmentRoleId]);

  const resolvedPrincipalId = useMemo(() => {
    if (selectedPrincipalId && users.some((user) => user.id === selectedPrincipalId)) {
      return selectedPrincipalId;
    }

    return users[0]?.id ?? "";
  }, [users, selectedPrincipalId]);

  const resolvedProjectId = useMemo(() => {
    if (selectedProjectId && projects.some((project) => project.id === selectedProjectId)) {
      return selectedProjectId;
    }

    return projects[0]?.id ?? "";
  }, [projects, selectedProjectId]);

  const resolvedScopeId = selectedScopeType === "PROJECT" ? resolvedProjectId : organizationId;

  const assignRoleMutationDisabled =
    createAssignmentMutation.isPending ||
    !resolvedPrincipalId ||
    !resolvedAssignmentRoleId ||
    (selectedScopeType === "PROJECT" && !resolvedProjectId);

  const usersById = useMemo(() => {
    const map = new Map<string, AccessUser>();
    for (const user of users) {
      map.set(user.id, user);
    }

    return map;
  }, [users]);

  const projectsById = useMemo(() => {
    const map = new Map<string, string>();
    for (const project of projects) {
      map.set(project.id, project.name);
    }

    return map;
  }, [projects]);

  const permissionsByModule = useMemo(() => {
    const grouped = new Map<string, AccessPermission[]>();
    for (const permission of permissions) {
      const existing = grouped.get(permission.moduleKey) ?? [];
      existing.push(permission);
      grouped.set(permission.moduleKey, existing);
    }

    return [...grouped.entries()]
      .map(([moduleKey, modulePermissions]) => [
        moduleKey,
        modulePermissions.sort((a, b) => a.key.localeCompare(b.key)),
      ] as const)
      .sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  const isPermissionDenied = (error: unknown) => {
    return Boolean(
      error &&
        typeof error === "object" &&
        "statusCode" in error &&
        (error as { statusCode?: unknown }).statusCode === 403,
    );
  };

  if (meQuery.isPending) {
    return <DataPageState description="Cargando contexto de organizacion activa." kind="loading" title="Accesos" />;
  }

  if (rolesQuery.isPending) {
    return <DataPageState description="Cargando roles del control de acceso." kind="loading" title="Accesos" />;
  }

  if (rolesQuery.isError) {
    if (isPermissionDenied(rolesQuery.error)) {
      return <PermissionDeniedState description="Tus capacidades actuales no incluyen administracion de roles." />;
    }

    return <DataPageState description="No pudimos cargar los roles del sistema." kind="error" onRetry={() => void rolesQuery.refetch()} title="Accesos" />;
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <Card>
        <CardHeader
          action={<Button onClick={() => setCreateOpen(true)} variant="primary">Nuevo rol</Button>}
          description="Gestiona permisos, roles y asignaciones para accesos por recurso y proyecto."
          title="Accesos de administracion"
        />
        <CardBody>
          {createRoleMutation.isError ? <InlineFeedback title={getReasonCodeCopy(createRoleMutation.error, "No pudimos crear el rol.")} tone="danger" /> : null}
          {roles.length === 0 ? <DataPageState description="No hay roles definidos para esta organizacion aun." kind="empty" title="Sin roles" /> : null}
          {roles.length > 0 ? (
            <List>
              {roles.map((role) => (
                <ListRow key={role.id}>
                  <ListItemContent>
                    <ListItemTitle>{role.name}</ListItemTitle>
                    <ListItemDescription>
                      {role.key} · {role.permissionKeys.length} permiso(s) · {role.systemDefined ? "Definido por sistema" : "Definido por usuario"}
                    </ListItemDescription>
                  </ListItemContent>
                  <ListItemMeta>
                    <Badge tone={getStatusTone(role.status)}>{role.status}</Badge>
                  </ListItemMeta>
                </ListRow>
              ))}
            </List>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          action={
            <Button
              disabled={assignPermissionsMutation.isPending || !selectedRole || !resolvedRoleId}
              onClick={() => {
                if (!selectedRole) {
                  return;
                }

                void assignPermissionsMutation.mutate(
                  {
                    roleId: selectedRole.id,
                    permissionKeys: selectedPermissionKeys,
                  },
                  {
                    onSuccess: () => {
                      setRolePermissionDrafts((currentDrafts) => ({
                        ...currentDrafts,
                        [selectedRole.id]: selectedPermissionKeys,
                      }));
                    },
                  },
                );
              }}
              variant="primary"
            >
              Guardar permisos
            </Button>
          }
          description="Asigna permisos por rol. Cada rol puede activarse para alcance organizacion o proyecto."
          title="Permisos por rol"
        />
        <CardBody>
          {assignPermissionsMutation.isError ? <InlineFeedback title={getReasonCodeCopy(assignPermissionsMutation.error, "No pudimos guardar permisos del rol.")} tone="danger" /> : null}

          {permissionsQuery.isError ? (
            isPermissionDenied(permissionsQuery.error) ? (
              <PermissionDeniedState description="No tienes permiso para leer el catalogo de permisos." />
            ) : (
              <DataPageState description="No pudimos cargar el catalogo de permisos." kind="error" onRetry={() => void permissionsQuery.refetch()} title="Permisos" />
            )
          ) : null}

          {permissionsQuery.isPending ? <DataPageState description="Cargando permisos del catalogo." kind="loading" title="Permisos" /> : null}

          {!permissionsQuery.isError && !permissionsQuery.isPending && roles.length > 0 ? (
            <div style={{ display: "grid", gap: "16px" }}>
              <div style={{ display: "grid", gap: "10px" }}>
                <FormField label="Rol" required>
                  <SelectField
                    onChange={(event) => {
                      const nextRoleId = event.target.value;
                      setSelectedRoleId(nextRoleId);
                      if (nextRoleId && rolePermissionDrafts[nextRoleId]) {
                        return;
                      }

                      const nextRole = roles.find((role) => role.id === nextRoleId);
                      if (!nextRole) {
                        return;
                      }

                      setRolePermissionDrafts((currentDrafts) => ({
                        ...currentDrafts,
                        [nextRole.id]: nextRole.permissionKeys,
                      }));
                    }}
                    value={resolvedRoleId}
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
              </div>

              {permissions.length === 0 ? (
                <DataPageState description="El catalogo de permisos esta vacio." kind="empty" title="Sin permisos" />
              ) : (
                <div style={{ display: "grid", gap: "14px" }}>
                  {permissionsByModule.map(([moduleKey, modulePermissions]) => (
                    <div key={moduleKey} style={{ display: "grid", gap: "10px" }}>
                      <p style={{ fontWeight: 600, marginBottom: 0 }}>{moduleKey}</p>
                      <div style={{ display: "grid", gap: "6px", maxHeight: "300px", overflow: "auto", padding: "4px" }}>
                        {modulePermissions.map((permission) => (
                          <label
                            key={permission.id}
                            style={{
                              alignItems: "center",
                              display: "grid",
                              gap: "4px",
                              gridTemplateColumns: "auto 1fr",
                            }}
                          >
                            <div style={{ display: "flex", gap: "8px", alignItems: "center", gridColumn: "1 / span 2" }}>
                              <input
                                checked={selectedPermissionKeys.includes(permission.key)}
                                onChange={(event) => {
                                  const permissionKey = permission.key;
                                  if (!selectedRole) {
                                    return;
                                  }

                                  if (event.target.checked) {
                                    setRolePermissionDrafts((currentDrafts) => {
                                      const currentKeys = currentDrafts[selectedRole.id] ?? selectedRole.permissionKeys;

                                      return {
                                        ...currentDrafts,
                                        [selectedRole.id]: [...new Set([...currentKeys, permissionKey])],
                                      };
                                    });
                                    return;
                                  }

                                  setRolePermissionDrafts((currentDrafts) => {
                                    const currentKeys = currentDrafts[selectedRole.id] ?? selectedRole.permissionKeys;

                                    return {
                                      ...currentDrafts,
                                      [selectedRole.id]: currentKeys.filter((item) => item !== permissionKey),
                                    };
                                  });
                                }}
                                type="checkbox"
                              />
                              <span style={{ fontFamily: "var(--font-family-mono)" }}>{permission.key}</span>
                              <Badge tone="neutral">{permission.actionKey}</Badge>
                            </div>
                            <span style={{ color: "var(--text-tertiary)", fontSize: "0.875rem", gridColumn: "1 / span 2", paddingLeft: "28px" }}>
                              {permission.description ?? `${permission.resourceKey} / ${permission.actionKey}`}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          action={
            <Button
              disabled={assignRoleMutationDisabled}
              onClick={() => {
                if (!resolvedPrincipalId || !resolvedAssignmentRoleId || !resolvedScopeId || !selectedScopeType) {
                  return;
                }

                if (selectedScopeType === "PROJECT" && !resolvedProjectId) {
                  return;
                }

                void createAssignmentMutation.mutate(
                  {
                    organizationId,
                    principalId: resolvedPrincipalId,
                    roleId: resolvedAssignmentRoleId,
                    scopeType: selectedScopeType,
                    scopeId: resolvedScopeId,
                  },
                  {
                    onSuccess: () => {
                      setPrincipalSearch("");
                    },
                  },
                );
              }}
              variant="primary"
            >
              Asignar rol
            </Button>
          }
          description="Asigna un rol a un usuario con alcance organizacion o proyecto."
          title="Asignar rol a usuario"
        />
        <CardBody>
          {createAssignmentMutation.isError ? (
            <InlineFeedback
              title={getReasonCodeCopy(createAssignmentMutation.error, "No pudimos crear la asignacion de rol.")}
              tone="danger"
            />
          ) : null}

          {assignmentsQuery.isError ? (
            isPermissionDenied(assignmentsQuery.error) ? (
              <PermissionDeniedState description="No tienes permiso para ver las asignaciones existentes." />
            ) : (
              <DataPageState
                description="No pudimos cargar las asignaciones de roles."
                kind="error"
                onRetry={() => void assignmentsQuery.refetch()}
                title="Asignaciones"
              />
            )
          ) : null}

          <div style={{ display: "grid", gap: "14px" }}>
            <div style={{ display: "grid", gap: "10px" }}>
              <FormField label="Buscar usuario" required>
                <TextInput
                  onChange={(event) => setPrincipalSearch(event.target.value)}
                  placeholder="Correo o nombre del usuario"
                  value={principalSearch}
                />
              </FormField>
              <FormField label="Usuario" required>
                {usersQuery.isPending ? (
                  <DataPageState description="Buscando usuarios." kind="loading" title="Usuarios" />
                ) : usersQuery.isError ? (
                  isPermissionDenied(usersQuery.error) ? (
                    <PermissionDeniedState description="No tienes permiso para leer usuarios." />
                  ) : (
                    <InlineFeedback
                      title={getReasonCodeCopy(usersQuery.error, "No pudimos cargar usuarios.")}
                      tone="danger"
                    />
                  )
                ) : (
                  <SelectField
                    onChange={(event) => {
                      setSelectedPrincipalId(event.target.value);
                    }}
                    value={resolvedPrincipalId}
                  >
                    <option value="">Selecciona un usuario</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.displayName} ({user.email})
                      </option>
                    ))}
                  </SelectField>
                )}
              </FormField>
              <FormField label="Rol" required>
                <SelectField
                  onChange={(event) => {
                    setSelectedAssignmentRoleId(event.target.value);
                  }}
                  value={resolvedAssignmentRoleId}
                >
                  <option value="">Selecciona un rol</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </SelectField>
              </FormField>
              <FormField label="Alcance" required>
                <SelectField
                  onChange={(event) => {
                    const scopeType = accessScopeTypeSchema.parse(event.target.value);
                    setSelectedScopeType(scopeType);
                  }}
                  value={selectedScopeType}
                >
                  <option value="ORGANIZATION">Organizacion</option>
                  <option value="PROJECT">Proyecto</option>
                </SelectField>
              </FormField>
              {selectedScopeType === "PROJECT" ? (
                <FormField label="Proyecto" required>
                  <SelectField
                    onChange={(event) => {
                      setSelectedProjectId(event.target.value);
                    }}
                    value={resolvedProjectId}
                  >
                    <option value="">Selecciona un proyecto</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
              ) : null}
            </div>

            {assignmentsQuery.isPending ? <DataPageState description="Cargando asignaciones de roles." kind="loading" title="Asignaciones" /> : null}

            {assignments.length === 0 ? (
              <DataPageState description="No hay asignaciones para esta organizacion." kind="empty" title="Asignaciones" />
            ) : (
              <List>
                {assignments.map((assignment) => {
                  const user = usersById.get(assignment.principalId);
                  const projectName =
                    assignment.scopeType === "PROJECT"
                      ? projectsById.get(assignment.scopeId) ?? assignment.scopeId
                      : assignment.scopeId === organizationId
                        ? "Organizacion"
                        : assignment.scopeId;

                  return (
                    <ListRow key={assignment.id}>
                      <ListItemContent>
                        <ListItemTitle>{user ? user.displayName : assignment.principalId}</ListItemTitle>
                        <ListItemDescription>
                          {assignment.roleName ?? assignment.roleKey ?? assignment.roleId} · {user?.email ?? "usuario sin catalogar"} · {assignment.scopeType} {assignment.scopeType === "PROJECT" ? projectName : ""}
                        </ListItemDescription>
                      </ListItemContent>
                      <ListItemMeta>
                        <Badge tone={getStatusTone(assignment.status)}>{assignment.status}</Badge>
                      </ListItemMeta>
                    </ListRow>
                  );
                })}
              </List>
            )}
          </div>
        </CardBody>
      </Card>

      <FormModal
        description="Crear un nuevo rol en esta organizacion y empezar a asignar permisos del sistema."
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)} variant="ghost">
              Cancelar
            </Button>
            <Button
              disabled={!roleKey.trim() || !roleName.trim() || createRoleMutation.isPending}
              onClick={() => {
                createRoleMutation.mutate(
                  {
                    organizationId,
                    key: roleKey,
                    name: roleName,
                  },
                  {
                    onSuccess: () => {
                      setCreateOpen(false);
                      setRoleKey("");
                      setRoleName("");
                    },
                  },
                );
              }}
              variant="primary"
            >
              Crear rol
            </Button>
          </>
        }
        initialFocusRef={nameInputRef}
        onOpenChange={setCreateOpen}
        open={createOpen}
        title="Nuevo rol"
      >
        <div style={{ display: "grid", gap: "14px" }}>
          <FormField label="Clave" required>
            <TextInput onChange={(event) => setRoleKey(event.target.value.toUpperCase())} ref={nameInputRef} value={roleKey} />
          </FormField>
          <FormField label="Nombre" required>
            <TextInput onChange={(event) => setRoleName(event.target.value)} value={roleName} />
          </FormField>
        </div>
      </FormModal>
    </div>
  );
}
