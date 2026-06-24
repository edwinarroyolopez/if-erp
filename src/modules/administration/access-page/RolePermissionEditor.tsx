import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchField } from "@/components/ui/search-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { AccessPermission } from "@/services/api/api-contracts";
import { getPermissionModulePresentation, getPermissionPresentation, type PermissionPresentation } from "./permission-presentation";
import { PermissionModuleCard } from "./PermissionModuleCard";
import styles from "./AccessPage.module.css";

type PermissionFilter = "all" | "selected";

type RolePermissionEditorProps = {
  permissions: AccessPermission[];
  selectedPermissionKeys: string[];
  onChange: (nextPermissionKeys: string[]) => void;
  disabled?: boolean;
  readOnly?: boolean;
};

export function RolePermissionEditor({ disabled = false, onChange, permissions, readOnly = false, selectedPermissionKeys }: RolePermissionEditorProps) {
  const [searchValue, setSearchValue] = useState("");
  const [filter, setFilter] = useState<PermissionFilter>("all");
  const [expandedModuleKeys, setExpandedModuleKeys] = useState<string[]>([]);

  const selectedPermissionSet = useMemo(() => new Set(selectedPermissionKeys), [selectedPermissionKeys]);

  const permissionPresentationByKey = useMemo(() => {
    const entries = permissions.map((permission) => [permission.key, getPermissionPresentation(permission)] as const);
    return new Map<string, PermissionPresentation>(entries);
  }, [permissions]);

  const moduleGroups = useMemo(() => {
    const searchQuery = searchValue.trim().toLowerCase();
    const grouped = new Map<string, AccessPermission[]>();

    for (const permission of permissions) {
      const existing = grouped.get(permission.moduleKey) ?? [];
      existing.push(permission);
      grouped.set(permission.moduleKey, existing);
    }

    return [...grouped.entries()]
      .map(([moduleKey, modulePermissions]) => {
        const modulePresentation = getPermissionModulePresentation(moduleKey);
        const visiblePermissions = modulePermissions.filter((permission) => {
          if (filter === "selected" && !selectedPermissionSet.has(permission.key)) {
            return false;
          }

          if (!searchQuery) {
            return true;
          }

          const presentation = permissionPresentationByKey.get(permission.key)!;
          const haystack = [
            permission.key,
            permission.moduleKey,
            permission.resourceKey,
            permission.actionKey,
            presentation.label,
            presentation.description,
            presentation.moduleLabel,
            presentation.actionLabel,
          ]
            .join(" ")
            .toLowerCase();

          return haystack.includes(searchQuery);
        });

        return {
          moduleKey,
          modulePermissions: [...modulePermissions].sort((left, right) => left.key.localeCompare(right.key)),
          visiblePermissions: visiblePermissions.sort((left, right) => left.key.localeCompare(right.key)),
          ...modulePresentation,
        };
      })
      .filter((group) => group.visiblePermissions.length > 0)
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [filter, permissionPresentationByKey, permissions, searchValue, selectedPermissionSet]);

  const autoExpandedModuleKey = searchValue.trim() || filter === "selected" ? moduleGroups[0]?.moduleKey ?? null : null;

  function updateSelectedKeys(nextKeys: string[]) {
    onChange([...new Set(nextKeys)].sort());
  }

  function togglePermission(permissionKey: string, checked: boolean) {
    if (checked) {
      updateSelectedKeys([...selectedPermissionKeys, permissionKey]);
      return;
    }

    updateSelectedKeys(selectedPermissionKeys.filter((currentPermissionKey) => currentPermissionKey !== permissionKey));
  }

  function toggleModulePermissions(modulePermissions: AccessPermission[], checked: boolean) {
    if (checked) {
      updateSelectedKeys([...selectedPermissionKeys, ...modulePermissions.map((permission) => permission.key)]);
      return;
    }

    const modulePermissionKeys = new Set(modulePermissions.map((permission) => permission.key));
    updateSelectedKeys(selectedPermissionKeys.filter((permissionKey) => !modulePermissionKeys.has(permissionKey)));
  }

  if (permissions.length === 0) {
    return <EmptyState compact description="El catalogo de permisos de esta organizacion todavia no tiene elementos disponibles." title="Sin permisos" variant="permissions" />;
  }

  return (
    <div className={styles.permissionEditor}>
      <div className={styles.detailToolbar}>
        <div className={styles.detailSearch}>
          <SearchField fullWidth onChange={setSearchValue} onSubmit={() => undefined} placeholder="Buscar permisos" value={searchValue} />
        </div>
        <SegmentedControl
          ariaLabel="Filtrar permisos"
          items={[
            { value: "all", label: "Todos", count: permissions.length },
            { value: "selected", label: "Seleccionados", count: selectedPermissionKeys.length },
          ]}
          onChange={setFilter}
          value={filter}
        />
      </div>

      {moduleGroups.length === 0 ? (
        <EmptyState compact description="Ajusta la busqueda o cambia el filtro para ver mas permisos." title="Sin resultados" variant="search" />
      ) : (
        <div className={styles.permissionModules}>
          {moduleGroups.map((moduleGroup) => (
            <PermissionModuleCard
              disabled={disabled}
              expanded={expandedModuleKeys.includes(moduleGroup.moduleKey) || autoExpandedModuleKey === moduleGroup.moduleKey}
              key={moduleGroup.moduleKey}
              moduleDescription={moduleGroup.description}
              moduleIcon={moduleGroup.icon}
              moduleKey={moduleGroup.moduleKey}
              moduleLabel={moduleGroup.label}
              modulePermissions={moduleGroup.modulePermissions}
              onToggleExpanded={() => {
                setExpandedModuleKeys((current) =>
                  current.includes(moduleGroup.moduleKey)
                    ? current.filter((item) => item !== moduleGroup.moduleKey)
                    : [...current, moduleGroup.moduleKey],
                );
              }}
              onToggleModuleSelection={(checked) => toggleModulePermissions(moduleGroup.modulePermissions, checked)}
              onTogglePermission={togglePermission}
              permissionPresentationByKey={permissionPresentationByKey}
              readOnly={readOnly}
              selectedPermissionKeys={selectedPermissionSet}
              visiblePermissions={moduleGroup.visiblePermissions}
            />
          ))}
        </div>
      )}
    </div>
  );
}
