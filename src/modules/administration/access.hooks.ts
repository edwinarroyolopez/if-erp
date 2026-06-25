"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accessKeys } from "@/lib/react-query/query-keys";
import {
  assignPermissionsToRole,
  createAccessRole,
  createRoleAssignment,
  fetchAccessAssignments,
  fetchAccessPermissions,
  fetchAccessRoles,
  fetchAccessUsers,
} from "./access.service";

export function useAccessPermissions(enabled: boolean) {
  return useQuery({
    queryKey: accessKeys.permissions(),
    queryFn: ({ signal }) => fetchAccessPermissions(signal),
    enabled,
  });
}

export function useAccessRoles(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: accessKeys.roles(organizationId),
    queryFn: ({ signal }) => fetchAccessRoles(signal),
    enabled,
  });
}

export function useAccessAssignments(organizationId: string, enabled: boolean) {
  return useQuery({
    queryKey: accessKeys.assignments(organizationId),
    queryFn: ({ signal }) => fetchAccessAssignments(signal),
    enabled,
  });
}

export function useAccessUsers(
  organizationId: string,
  search: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: accessKeys.users(organizationId, { search }),
    queryFn: ({ signal }) => fetchAccessUsers(search, signal),
    enabled,
  });
}

export function useCreateRoleMutation(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAccessRole,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: accessKeys.roles(organizationId) });
      await queryClient.invalidateQueries({ queryKey: accessKeys.assignments(organizationId) });
    },
  });
}

export function useAssignPermissionsMutation(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roleId, permissionKeys }: { roleId: string; permissionKeys: string[] }) =>
      assignPermissionsToRole(roleId, permissionKeys),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: accessKeys.roles(organizationId) });
      await queryClient.invalidateQueries({ queryKey: accessKeys.permissions() });
    },
  });
}

export function useCreateRoleAssignmentMutation(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRoleAssignment,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: accessKeys.assignments(organizationId) });
    },
  });
}
