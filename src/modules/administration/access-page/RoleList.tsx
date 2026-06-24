import { EmptyState } from "@/components/ui/empty-state";
import { SearchField } from "@/components/ui/search-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { List, ListItemContent, ListItemDescription, ListItemLeading, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { InflightIcon } from "@/lib/design-system/icons";
import { getStatusTone } from "@/lib/domain/status-tone";
import type { AccessRole } from "@/services/api/api-contracts";
import { getRoleListDescription } from "./access-page.utils";
import styles from "./AccessPage.module.css";

type RoleListProps = {
  roles: AccessRole[];
  selectedRoleId: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSelectRole: (roleId: string) => void;
  onCreateRole: () => void;
};

export function RoleList({ onCreateRole, onSearchChange, onSelectRole, roles, searchValue, selectedRoleId }: RoleListProps) {
  return (
    <div className={styles.rolePanelHeader}>
      <div>
        <h2 className={styles.rolePanelTitle}>Roles</h2>
        <p className={styles.rolePanelDescription}>Selecciona un rol para revisar su cobertura y editar sus permisos.</p>
      </div>

      <SearchField fullWidth onChange={onSearchChange} onSubmit={() => undefined} placeholder="Buscar roles" value={searchValue} />

      {roles.length === 0 ? (
        <EmptyState
          compact
          description={searchValue.trim() ? "Prueba con otro nombre o limpia la busqueda actual." : "Crea el primer rol para comenzar a administrar accesos."}
          primaryAction={
            !searchValue.trim() ? (
              <Button onClick={onCreateRole} size="sm" variant="ghost">
                Nuevo rol
              </Button>
            ) : null
          }
          title={searchValue.trim() ? "Sin coincidencias" : "Sin roles"}
          variant="search"
        />
      ) : (
        <List aria-label="Roles disponibles" className={styles.roleList} density="compact" role="listbox">
          {roles.map((role) => {
            const selected = role.id === selectedRoleId;

            return (
           <ListRow
                aria-selected={selected}
                className={styles.roleRow}
                key={role.id}
                aria-label={`${role.name} · ${role.key} · ${role.status} · ${role.permissionKeys.length} permiso${role.permissionKeys.length === 1 ? "" : "s"}`}
                onClick={() => onSelectRole(role.id)}
                role="option"
                selected={selected}
              >
                <ListItemLeading className={styles.roleLeading}>
                  <InflightIcon name={role.systemDefined ? "lock" : "shield"} size={18} />
                </ListItemLeading>
                <ListItemContent>
                  <ListItemTitle>{role.name}</ListItemTitle>
                  <ListItemDescription>{getRoleListDescription(role)}</ListItemDescription>
                  <span className={styles.roleKey}>{role.key}</span>
                </ListItemContent>
                <ListItemMeta className={styles.roleStatusMeta}>
                  {role.systemDefined ? <InflightIcon aria-hidden="true" name="lock" size={16} /> : null}
                  <Badge tone={getStatusTone(role.status)}>{role.status}</Badge>
                </ListItemMeta>
              </ListRow>
            );
          })}
        </List>
      )}
    </div>
  );
}
