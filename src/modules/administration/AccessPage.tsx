"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DataPageState } from "@/components/data-page/DataPageState";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InflightIcon } from "@/lib/design-system/icons";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { AssignmentsWorkspace } from "./access-page/AssignmentsWorkspace";
import styles from "./access-page/AccessPage.module.css";
import { CreateRoleModal } from "./access-page/CreateRoleModal";
import { comparePermissionKeys } from "./access-page/access-page.utils";
import { RolesAccessWorkspace } from "./access-page/RolesAccessWorkspace";
import { UnsavedChangesDialog } from "./access-page/UnsavedChangesDialog";
import { useUnsavedChangesGuard } from "./access-page/useUnsavedChangesGuard";
import { useAccessPermissions, useAccessRoles, useAssignPermissionsMutation } from "./access.hooks";

type AccessSection = "roles" | "assignments";

type FeedbackState = {
  tone: "danger" | "info" | "success" | "warning";
  title: string;
  description?: string;
} | null;

const EMPTY_CHANGE_SUMMARY = {
  added: [],
  removed: [],
  total: 0,
};

export function AccessPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const rolesQuery = useAccessRoles(organizationId, Boolean(organizationId));
  const permissionsQuery = useAccessPermissions(Boolean(organizationId));
  const assignPermissionsMutation = useAssignPermissionsMutation(organizationId);

  const roles = useMemo(() => rolesQuery.data?.items ?? [], [rolesQuery.data]);
  const permissions = useMemo(() => permissionsQuery.data?.items ?? [], [permissionsQuery.data]);
  const permissionIndex = useMemo(() => new Map(permissions.map((permission) => [permission.key, permission] as const)), [permissions]);

  const [section, setSection] = useState<AccessSection>("roles");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [rolePermissionDrafts, setRolePermissionDrafts] = useState<Record<string, string[]>>({});
  const [rolePermissionSnapshots, setRolePermissionSnapshots] = useState<Record<string, { version: number; permissionKeys: string[] }>>({});
  const [permissionFeedback, setPermissionFeedback] = useState<FeedbackState>(null);
  const [createRoleRestoreFocusElement, setCreateRoleRestoreFocusElement] = useState<HTMLElement | null>(null);
  const isCompactMode = useMediaQuery("(max-width: 768px)");

  const resolvedRoleId = useMemo(() => {
    if (selectedRoleId && roles.some((role) => role.id === selectedRoleId)) {
      return selectedRoleId;
    }

    return roles[0]?.id ?? "";
  }, [roles, selectedRoleId]);

  const selectedRole = useMemo(() => roles.find((role) => role.id === resolvedRoleId), [resolvedRoleId, roles]);
  const persistedPermissionKeys = useMemo(() => {
    if (!selectedRole) {
      return [] as string[];
    }

    const snapshot = rolePermissionSnapshots[selectedRole.id];
    if (snapshot && snapshot.version >= selectedRole.version) {
      return snapshot.permissionKeys;
    }

    return selectedRole.permissionKeys;
  }, [rolePermissionSnapshots, selectedRole]);
  const selectedPermissionKeys = useMemo(() => {
    if (!selectedRole) {
      return [] as string[];
    }

    return rolePermissionDrafts[selectedRole.id] ?? persistedPermissionKeys;
  }, [persistedPermissionKeys, rolePermissionDrafts, selectedRole]);
  const changeSummary = useMemo(
    () => (selectedRole ? comparePermissionKeys(selectedPermissionKeys, persistedPermissionKeys) : EMPTY_CHANGE_SUMMARY),
    [persistedPermissionKeys, selectedPermissionKeys, selectedRole],
  );
  const hasChanges = changeSummary.total > 0;
  const permissionsError = permissionsQuery.isError
    ? {
        denied: isPermissionDenied(permissionsQuery.error),
        message: getReasonCodeCopy(permissionsQuery.error, "No pudimos cargar el catalogo de permisos."),
      }
    : null;

  const discardSelectedRoleChanges = useCallback(() => {
    if (!selectedRole) {
      return;
    }

    setRolePermissionDrafts((currentDrafts) => {
      const nextDrafts = { ...currentDrafts };
      delete nextDrafts[selectedRole.id];
      return nextDrafts;
    });
    setPermissionFeedback(null);
  }, [selectedRole]);

  const persistSelectedRoleChanges = useCallback(async () => {
    if (!selectedRole) {
      return;
    }

    try {
      const response = await assignPermissionsMutation.mutateAsync({
        roleId: selectedRole.id,
        permissionKeys: selectedPermissionKeys,
      });

      setRolePermissionSnapshots((currentSnapshots) => ({
        ...currentSnapshots,
        [selectedRole.id]: {
          version: response.version,
          permissionKeys: selectedPermissionKeys,
        },
      }));
      setRolePermissionDrafts((currentDrafts) => {
        const nextDrafts = { ...currentDrafts };
        delete nextDrafts[selectedRole.id];
        return nextDrafts;
      });
      setPermissionFeedback({
        tone: "success",
        title: "Permisos guardados",
        description: "La cobertura del rol se actualizo correctamente.",
      });
      await rolesQuery.refetch();
    } catch (error) {
      setPermissionFeedback({
        tone: "danger",
        title: "No pudimos guardar permisos del rol.",
        description: getReasonCodeCopy(error, "No pudimos guardar permisos del rol."),
      });
      throw error;
    }
  }, [assignPermissionsMutation, rolesQuery, selectedPermissionKeys, selectedRole]);

  const handleSaveSelectedRoleChanges = useCallback(() => {
    void persistSelectedRoleChanges().catch(() => undefined);
  }, [persistSelectedRoleChanges]);

  const unsavedChangesGuard = useUnsavedChangesGuard({
    enabled: section === "roles" && hasChanges,
    formatSaveError: (error) => getReasonCodeCopy(error, "No pudimos guardar permisos del rol."),
    onDiscardChanges: discardSelectedRoleChanges,
    onSaveChanges: persistSelectedRoleChanges,
  });

  const requestRoleSelection = useCallback(
    (roleId: string, options?: { preserveFeedback?: boolean }) => {
      if (!roleId) {
        return;
      }

      const applySelection = (selectionOptions?: { preserveFeedback?: boolean }) => {
        setSelectedRoleId(roleId);
        if (!selectionOptions?.preserveFeedback && !options?.preserveFeedback) {
          setPermissionFeedback(null);
        }
        if (isCompactMode) {
          setMobileDetailOpen(true);
        }
      };

      if (roleId === resolvedRoleId) {
        applySelection();
        return;
      }

      unsavedChangesGuard.requestConfirmation(() => {
        applySelection({ preserveFeedback: true });
      });
    },
    [isCompactMode, resolvedRoleId, unsavedChangesGuard],
  );

  const requestSectionChange = useCallback(
    (nextSection: AccessSection) => {
      if (nextSection === section) {
        return;
      }

      const applySectionChange = () => {
        setSection(nextSection);
        if (nextSection === "assignments") {
          setMobileDetailOpen(false);
        }
        setPermissionFeedback(null);
      };

      if (section === "roles" && hasChanges) {
        unsavedChangesGuard.requestConfirmation(applySectionChange);
        return;
      }

      applySectionChange();
      },
    [hasChanges, section, unsavedChangesGuard],
  );

  const requestOpenCreateRole = useCallback(() => {
    const applyOpen = () => setCreateOpen(true);

    if (section === "roles" && hasChanges) {
      unsavedChangesGuard.requestConfirmation(applyOpen);
      return;
    }

    applyOpen();
  }, [hasChanges, section, unsavedChangesGuard]);

  const handleRoleCreated = useCallback(
    async ({ feedback, roleId }: { roleId: string; feedback: Exclude<FeedbackState, null> }) => {
      await rolesQuery.refetch();
      setSection("roles");
      setSelectedRoleId(roleId);
      setMobileDetailOpen(true);
      setPermissionFeedback(feedback);
    },
    [rolesQuery],
  );

  if (meQuery.isPending) {
    return <DataPageState description="Cargando el contexto de la organizacion activa." kind="loading" title="Accesos" />;
  }

  if (!organizationId) {
    return <DataPageState description="Necesitas una organizacion activa para administrar accesos." kind="empty" title="Accesos" />;
  }

  if (rolesQuery.isPending) {
    return <DataPageState description="Cargando roles disponibles para esta organizacion." kind="loading" title="Accesos" />;
  }

  if (rolesQuery.isError) {
    if (isPermissionDenied(rolesQuery.error)) {
      return <PermissionDeniedState description="Tus capacidades actuales no incluyen administracion de roles y accesos." />;
    }

    return <DataPageState description="No pudimos cargar los roles del sistema." kind="error" onRetry={() => void rolesQuery.refetch()} title="Accesos" />;
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h1 className={styles.title}>Accesos</h1>
          <p className={styles.description}>Gestiona los roles, permisos y asignaciones de esta organizacion.</p>
        </div>

        <Button
          iconStart={<InflightIcon name="plus" size={16} />}
          onClick={(event) => {
            setCreateRoleRestoreFocusElement(event.currentTarget);
            requestOpenCreateRole();
          }}
          variant="primary"
        >
          Nuevo rol
        </Button>
      </header>

      <div className={styles.sectionControl}>
        <SegmentedControl
          ariaLabel="Secciones de accesos"
          items={[
            { value: "roles", label: "Roles y permisos" },
            { value: "assignments", label: "Asignar acceso" },
          ]}
          onChange={(value) => requestSectionChange(value as AccessSection)}
          role="tablist"
          value={section}
        />
      </div>

      {section === "roles" ? (
        <RolesAccessWorkspace
          changeSummary={changeSummary}
          hasChanges={hasChanges}
          isCompactMode={isCompactMode}
          mobileDetailOpen={mobileDetailOpen}
          onBackToRoleList={() => setMobileDetailOpen(false)}
          onCreateRole={requestOpenCreateRole}
          onDiscardChanges={discardSelectedRoleChanges}
          onRequestRoleSelection={requestRoleSelection}
          onRetryPermissions={() => void permissionsQuery.refetch()}
          onSaveChanges={handleSaveSelectedRoleChanges}
          onSelectedPermissionKeysChange={(nextPermissionKeys) => {
            if (!selectedRole) {
              return;
            }

            setPermissionFeedback(null);
            setRolePermissionDrafts((currentDrafts) => ({
              ...currentDrafts,
              [selectedRole.id]: nextPermissionKeys,
            }));
          }}
          permissionFeedback={permissionFeedback}
          permissionIndex={permissionIndex}
          permissions={permissions}
          permissionsError={permissionsError}
          permissionsLoading={permissionsQuery.isPending}
          roles={roles}
          savePending={assignPermissionsMutation.isPending}
          selectedPermissionKeys={selectedPermissionKeys}
          selectedRole={selectedRole}
          selectedRoleId={resolvedRoleId}
        />
      ) : (
        <AssignmentsWorkspace organizationId={organizationId} roles={roles} />
      )}

      {createOpen ? (
        <CreateRoleModal
          onCreated={handleRoleCreated}
          onOpenChange={setCreateOpen}
          open={createOpen}
          organizationId={organizationId}
          permissions={permissions}
          restoreFocusElement={createRoleRestoreFocusElement}
          roles={roles}
        />
      ) : null}

      <UnsavedChangesDialog {...unsavedChangesGuard.dialogProps} />
    </div>
  );
}

function isPermissionDenied(error: unknown) {
  return Boolean(
    error &&
      typeof error === "object" &&
      "statusCode" in error &&
      (error as { statusCode?: unknown }).statusCode === 403,
  );
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const update = () => setMatches(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [query]);

  return matches;
}
