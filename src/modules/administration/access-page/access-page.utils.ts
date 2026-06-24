import type { AccessPermission, AccessRole, AccessRoleAssignment } from "@/services/api/api-contracts";

export type PermissionChangeSummary = {
  added: string[];
  removed: string[];
  total: number;
};

export function comparePermissionKeys(currentKeys: string[], baselineKeys: string[]): PermissionChangeSummary {
  const current = new Set(currentKeys);
  const baseline = new Set(baselineKeys);
  const added = [...current].filter((key) => !baseline.has(key)).sort();
  const removed = [...baseline].filter((key) => !current.has(key)).sort();

  return {
    added,
    removed,
    total: added.length + removed.length,
  };
}

export function arePermissionKeysEqual(left: string[], right: string[]) {
  if (left.length !== right.length) {
    return false;
  }

  const normalizedLeft = [...left].sort();
  const normalizedRight = [...right].sort();
  return normalizedLeft.every((value, index) => value === normalizedRight[index]);
}

export function countCoveredModules(permissionKeys: string[], permissionIndex: Map<string, AccessPermission>) {
  const modules = new Set<string>();

  for (const permissionKey of permissionKeys) {
    const permission = permissionIndex.get(permissionKey);
    if (permission) {
      modules.add(permission.moduleKey);
    }
  }

  return modules.size;
}

export function getRolePermissionSummary(role: AccessRole | undefined, selectedPermissionKeys: string[], permissionIndex: Map<string, AccessPermission>) {
  if (!role) {
    return "";
  }

  const permissionCount = selectedPermissionKeys.length;
  const moduleCount = countCoveredModules(selectedPermissionKeys, permissionIndex);

  if (permissionCount === 0) {
    return "Sin permisos asignados";
  }

  return `${permissionCount} permiso${permissionCount === 1 ? "" : "s"} en ${moduleCount} modulo${moduleCount === 1 ? "" : "s"}`;
}

export function getRoleListDescription(role: AccessRole) {
  const permissionCount = role.permissionKeys.length;
  const permissionText = `${permissionCount} permiso${permissionCount === 1 ? "" : "s"}`;
  const systemText = role.systemDefined ? "Administrado por el sistema" : "Activo";

  return `${permissionText} · ${systemText}`;
}

export function getRoleKeyCopy(role: AccessRole | undefined) {
  if (!role) {
    return "";
  }

  return `${role.key} · ${role.status}`;
}

export function getUserInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "--";
  }

  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function getAssignmentScopeCopy(assignment: AccessRoleAssignment, organizationId: string, projectNameById: Map<string, string>) {
  if (assignment.scopeType === "PROJECT") {
    const projectName = projectNameById.get(assignment.scopeId) ?? assignment.scopeId;
    return `Proyecto · ${projectName}`;
  }

  if (assignment.scopeType === "ORGANIZATION" && assignment.scopeId === organizationId) {
    return "Organizacion";
  }

  return `${assignment.scopeType} · ${assignment.scopeId}`;
}

export function toRoleKeyCandidate(name: string) {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, "")
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .toUpperCase();
}

export function validateRoleKey(key: string) {
  const trimmedKey = key.trim();

  if (!trimmedKey) {
    return "La key es obligatoria.";
  }

  if (trimmedKey.length < 3) {
    return "La key debe tener al menos 3 caracteres.";
  }

  if (!/^[A-Z0-9_]+$/.test(trimmedKey)) {
    return "Usa solo mayusculas, numeros y guion bajo.";
  }

  return null;
}
