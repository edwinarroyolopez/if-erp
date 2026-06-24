import { Badge } from "@/components/ui/badge";
import { SelectionControl } from "@/components/forms/selection-control";
import { InflightIcon } from "@/lib/design-system/icons";
import type { AccessPermission } from "@/services/api/api-contracts";
import type { PermissionPresentation } from "./permission-presentation";
import { PermissionSelectionRow } from "./PermissionSelectionRow";
import styles from "./AccessPage.module.css";

type PermissionModuleCardProps = {
  moduleDescription: string;
  moduleIcon: PermissionPresentation["icon"];
  moduleKey: string;
  moduleLabel: string;
  selectedPermissionKeys: Set<string>;
  visiblePermissions: AccessPermission[];
  modulePermissions: AccessPermission[];
  permissionPresentationByKey: Map<string, PermissionPresentation>;
  expanded: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onToggleExpanded: () => void;
  onToggleModuleSelection: (checked: boolean) => void;
  onTogglePermission: (permissionKey: string, checked: boolean) => void;
};

export function PermissionModuleCard({
  disabled = false,
  expanded,
  moduleDescription,
  moduleIcon,
  moduleKey,
  moduleLabel,
  modulePermissions,
  onToggleExpanded,
  onToggleModuleSelection,
  onTogglePermission,
  permissionPresentationByKey,
  readOnly = false,
  selectedPermissionKeys,
  visiblePermissions,
}: PermissionModuleCardProps) {
  const selectedCount = modulePermissions.filter((permission) => selectedPermissionKeys.has(permission.key)).length;
  const allSelected = selectedCount === modulePermissions.length && modulePermissions.length > 0;
  const partiallySelected = selectedCount > 0 && selectedCount < modulePermissions.length;
  const countCopy = `${selectedCount} de ${modulePermissions.length}`;

  return (
    <section className={styles.permissionModule} data-expanded={expanded} id={`permission-module-${moduleKey}`}>
      <div className={styles.permissionModuleHeader}>
        <button
          aria-controls={`permission-module-panel-${moduleKey}`}
          aria-expanded={expanded}
          aria-label={`${expanded ? "Ocultar" : "Expandir"} permisos del modulo ${moduleLabel}`}
          className={styles.permissionModuleToggle}
          onClick={onToggleExpanded}
          type="button"
        >
          <span className={styles.permissionModuleIcon}>
            <InflightIcon name={moduleIcon} size={18} />
          </span>
          <span className={styles.permissionModuleSummary}>
            <span className={styles.permissionModuleTitleRow}>
              <strong className={styles.permissionModuleTitle}>{moduleLabel}</strong>
              <span className={styles.permissionModuleCount}>{countCopy}</span>
            </span>
            <span className={styles.permissionModuleDescription}>{moduleDescription}</span>
          </span>
          <InflightIcon className={styles.permissionModuleChevron} name="chevron-down" size={18} />
        </button>

        <div className={styles.permissionModuleActions}>
          {readOnly ? (
            <Badge tone={allSelected ? "info" : "neutral"}>{allSelected ? "Cobertura completa" : "Solo lectura"}</Badge>
          ) : (
            <label className={styles.permissionModuleSelectionLabel}>
              <SelectionControl
                aria-label={`Seleccionar todo el modulo ${moduleLabel}`}
                checked={allSelected}
                disabled={disabled}
                indeterminate={partiallySelected}
                onChange={onToggleModuleSelection}
              />
              <span>Todo el modulo</span>
            </label>
          )}
        </div>
      </div>

      {expanded ? (
        <div className={styles.permissionModuleBody} id={`permission-module-panel-${moduleKey}`}>
          <div className={styles.permissionRows}>
            {visiblePermissions.map((permission) => (
              <PermissionSelectionRow
                checked={selectedPermissionKeys.has(permission.key)}
                disabled={disabled}
                key={permission.id}
                onChange={(checked) => onTogglePermission(permission.key, checked)}
                permission={permission}
                presentation={permissionPresentationByKey.get(permission.key)!}
                readOnly={readOnly}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
