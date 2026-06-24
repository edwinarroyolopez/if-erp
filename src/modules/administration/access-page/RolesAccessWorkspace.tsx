import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { StickyActionBar } from "@/components/ui/sticky-action-bar";
import { InflightIcon } from "@/lib/design-system/icons";
import { getStatusTone } from "@/lib/domain/status-tone";
import type { AccessPermission, AccessRole } from "@/services/api/api-contracts";
import { comparePermissionKeys, getRoleKeyCopy, getRolePermissionSummary, type PermissionChangeSummary } from "./access-page.utils";
import { RoleList } from "./RoleList";
import { RolePermissionEditor } from "./RolePermissionEditor";
import styles from "./AccessPage.module.css";

type FeedbackState = {
  tone: "danger" | "info" | "success" | "warning";
  title: string;
  description?: string;
} | null;

type RolesAccessWorkspaceProps = {
  roles: AccessRole[];
  permissions: AccessPermission[];
  selectedRole: AccessRole | undefined;
  selectedRoleId: string;
  selectedPermissionKeys: string[];
  permissionIndex: Map<string, AccessPermission>;
  hasChanges: boolean;
  changeSummary: PermissionChangeSummary;
  permissionFeedback: FeedbackState;
  permissionsLoading: boolean;
  permissionsError: { denied: boolean; message: string } | null;
  onRetryPermissions: () => void;
  savePending: boolean;
  isCompactMode: boolean;
  mobileDetailOpen: boolean;
  onBackToRoleList: () => void;
  onCreateRole: () => void;
  onRequestRoleSelection: (roleId: string) => void;
  onSelectedPermissionKeysChange: (nextPermissionKeys: string[]) => void;
  onSaveChanges: () => void;
  onDiscardChanges: () => void;
};

export function RolesAccessWorkspace({
  changeSummary,
  hasChanges,
  isCompactMode,
  mobileDetailOpen,
  onBackToRoleList,
  onCreateRole,
  onDiscardChanges,
  onRequestRoleSelection,
  onRetryPermissions,
  onSaveChanges,
  onSelectedPermissionKeysChange,
  permissionFeedback,
  permissionsError,
  permissionIndex,
  permissionsLoading,
  permissions,
  roles,
  savePending,
  selectedPermissionKeys,
  selectedRole,
  selectedRoleId,
}: RolesAccessWorkspaceProps) {
  const matchingSelectedRole = selectedRole ? roles.find((role) => role.id === selectedRole.id) : undefined;
  const [roleSearchValue, setRoleSearchValue] = useState("");
  const filteredRoles = useMemo(() => {
    const query = roleSearchValue.trim().toLowerCase();

    if (!query) {
      return roles;
    }

    return roles.filter((role) => [role.name, role.key, role.status].join(" ").toLowerCase().includes(query));
  }, [roleSearchValue, roles]);

  const roleSummary = getRolePermissionSummary(selectedRole, selectedPermissionKeys, permissionIndex);
  const isSystemManagedRole = Boolean(selectedRole?.systemDefined);
  const isFullCoverageSystemRole = isSystemManagedRole && comparePermissionKeys(permissions.map((permission) => permission.key), selectedPermissionKeys).total === 0;
  const stickyDescription = `${changeSummary.added.length} agregado${changeSummary.added.length === 1 ? "" : "s"} · ${changeSummary.removed.length} retirado${changeSummary.removed.length === 1 ? "" : "s"}`;

  return (
    <Card className={styles.workspaceCard}>
      <CardBody className={styles.workspaceBody}>
        <div className={styles.workspaceGrid}>
          <aside className={styles.rolePanel} data-hidden={isCompactMode && mobileDetailOpen}>
            <RoleList
              onCreateRole={onCreateRole}
              onSearchChange={setRoleSearchValue}
              onSelectRole={onRequestRoleSelection}
              roles={filteredRoles}
              searchValue={roleSearchValue}
              selectedRoleId={selectedRoleId}
            />
          </aside>

          <section className={styles.detailPanel} data-hidden={isCompactMode && !mobileDetailOpen}>
            {!matchingSelectedRole ? (
              <div className={styles.detailEmpty}>
                <EmptyState compact description="Selecciona un rol para revisar sus permisos y cambios pendientes." title="Elige un rol" variant="permissions" />
              </div>
            ) : (
              <>
                <div className={styles.detailHeader}>
                  <div className={styles.detailHeaderMain}>
                    {isCompactMode ? (
                      <Button className={styles.detailBack} iconStart={<InflightIcon name="chevron-left" size={16} />} onClick={onBackToRoleList} size="sm" variant="ghost">
                        Volver a roles
                      </Button>
                    ) : null}

                    <span className={styles.detailEyebrow}>{getRoleKeyCopy(matchingSelectedRole)}</span>
                    <h2 className={styles.detailTitle}>{matchingSelectedRole.name}</h2>
                    <p className={styles.detailSummary}>{roleSummary}</p>
                  </div>

                  <div className={styles.roleStatusMeta}>
                    {matchingSelectedRole.systemDefined ? <Badge tone="info">Sistema</Badge> : null}
                    <Badge tone={getStatusTone(matchingSelectedRole.status)}>{matchingSelectedRole.status}</Badge>
                  </div>
                </div>

                {permissionFeedback ? <InlineFeedback compact description={permissionFeedback.description} title={permissionFeedback.title} tone={permissionFeedback.tone} /> : null}

                {isSystemManagedRole ? (
                  <InlineFeedback
                    className={styles.systemBanner}
                    compact
                    description={
                      isFullCoverageSystemRole
                        ? "Este rol incluye automaticamente todos los permisos disponibles. Puedes revisar su cobertura, pero no modificarla."
                        : "La cobertura de este rol se administra desde el sistema. Puedes revisarla, pero no modificarla desde esta pantalla."
                    }
                    title="Rol administrado por el sistema"
                    tone="info"
                  />
                ) : null}

                {permissionsLoading ? (
                  <DataPageState description="Cargando el catalogo de permisos del rol seleccionado." kind="loading" title="Permisos" />
                ) : permissionsError ? (
                  permissionsError.denied ? (
                    <PermissionDeniedState description="No tienes permiso para consultar el catalogo de permisos." />
                  ) : (
                    <DataPageState description={permissionsError.message} kind="error" onRetry={onRetryPermissions} title="Permisos" />
                  )
                ) : (
                  <RolePermissionEditor
                    disabled={savePending}
                    onChange={onSelectedPermissionKeysChange}
                    permissions={permissions}
                    readOnly={isSystemManagedRole}
                    selectedPermissionKeys={selectedPermissionKeys}
                  />
                )}

                {hasChanges && !isSystemManagedRole && !permissionsLoading && !permissionsError ? (
                  <StickyActionBar
                    actions={
                      <>
                        <Button disabled={savePending} onClick={onDiscardChanges} variant="ghost">
                          Descartar
                        </Button>
                        <Button disabled={savePending} iconStart={<InflightIcon name="check" size={16} />} onClick={onSaveChanges} variant="primary">
                          {savePending ? "Guardando..." : "Guardar cambios"}
                        </Button>
                      </>
                    }
                    description={stickyDescription}
                    title={`${changeSummary.total} cambio${changeSummary.total === 1 ? "" : "s"} sin guardar`}
                  />
                ) : null}
              </>
            )}
          </section>
        </div>
      </CardBody>
    </Card>
  );
}
