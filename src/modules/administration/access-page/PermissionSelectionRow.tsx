import { Badge } from "@/components/ui/badge";
import { SelectionControl } from "@/components/forms/selection-control";
import type { AccessPermission } from "@/services/api/api-contracts";
import type { PermissionPresentation } from "./permission-presentation";
import styles from "./AccessPage.module.css";

type PermissionSelectionRowProps = {
  permission: AccessPermission;
  presentation: PermissionPresentation;
  checked: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (checked: boolean) => void;
};

export function PermissionSelectionRow({ checked, disabled = false, onChange, permission, presentation, readOnly = false }: PermissionSelectionRowProps) {
  return (
    <label className={styles.permissionRow} data-checked={checked} data-disabled={disabled} data-readonly={readOnly}>
      <SelectionControl
        aria-label={presentation.label}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        readOnly={readOnly}
      />
      <span className={styles.permissionRowBody}>
        <span className={styles.permissionRowHeader}>
          <strong className={styles.permissionRowTitle}>{presentation.label}</strong>
          <Badge tone="neutral">{presentation.actionLabel}</Badge>
        </span>
        <span className={styles.permissionRowDescription}>{presentation.description}</span>
        <code className={styles.permissionKey}>{permission.key}</code>
      </span>
    </label>
  );
}
