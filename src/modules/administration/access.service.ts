import { z } from "zod";
import { apiRequest } from "@/services/api/api-client";
import {
  accessCreateRoleResponseSchema,
  accessPermissionListResponseSchema,
  accessRoleAssignmentListResponseSchema,
  accessRoleAssignmentPayloadSchema,
  accessRoleAssignmentResponseSchema,
  accessRoleListResponseSchema,
  accessRolePermissionResponseSchema,
  accessUserListResponseSchema,
} from "@/services/api/api-contracts";

const createRolePayloadSchema = z.object({
  organizationId: z.string().min(1),
  key: z.string().min(3),
  name: z.string().min(3),
});

const rolePermissionPayloadSchema = z.object({
  permissionKeys: z.array(z.string().min(1)),
});

export function fetchAccessPermissions(signal?: AbortSignal) {
  return apiRequest({
    path: "/permissions",
    schema: accessPermissionListResponseSchema,
    signal,
  });
}

export function fetchAccessRoles(signal?: AbortSignal) {
  return apiRequest({
    path: "/roles",
    schema: accessRoleListResponseSchema,
    signal,
  });
}

export function fetchAccessAssignments(signal?: AbortSignal) {
  return apiRequest({
    path: "/role-assignments",
    schema: accessRoleAssignmentListResponseSchema,
    signal,
  });
}

export function fetchAccessUsers(search?: string, signal?: AbortSignal) {
  const trimmedSearch = search?.trim();
  const query = trimmedSearch ? `?q=${encodeURIComponent(trimmedSearch)}` : "";

  return apiRequest({
    path: `/admin/users${query}`,
    schema: accessUserListResponseSchema,
    signal,
  });
}

export function createAccessRole(input: z.infer<typeof createRolePayloadSchema>) {
  return apiRequest({
    body: createRolePayloadSchema.parse(input),
    method: "POST",
    path: "/roles",
    schema: accessCreateRoleResponseSchema,
  });
}

export function assignPermissionsToRole(roleId: string, permissionKeys: string[]) {
  return apiRequest({
    body: rolePermissionPayloadSchema.parse({ permissionKeys }),
    method: "POST",
    path: `/roles/${roleId}/permissions`,
    schema: accessRolePermissionResponseSchema,
  });
}

export function createRoleAssignment(payload: z.infer<typeof accessRoleAssignmentPayloadSchema>) {
  return apiRequest({
    body: payload,
    method: "POST",
    path: "/role-assignments",
    schema: accessRoleAssignmentResponseSchema,
  });
}
