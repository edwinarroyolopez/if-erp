"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authKeys } from "@/lib/react-query/query-keys";
import { clearBrowserQueryClient } from "@/lib/react-query/query-client";
import { shellStore } from "@/stores/shell.store";
import { sessionStore } from "@/stores/session.store";
import {
  fetchAuthCapabilities,
  fetchAuthMe,
  fetchAuthSessions,
  loginWithPassword,
  logoutAllWebSessions,
  logoutWebSession,
  revokeSession,
} from "./auth.service";

export function useAuthMe(enabled: boolean) {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => fetchAuthMe(signal),
    enabled,
  });
}

export function useAuthCapabilities(enabled: boolean) {
  return useQuery({
    queryKey: authKeys.capabilities(),
    queryFn: ({ signal }) => fetchAuthCapabilities(signal),
    enabled,
  });
}

export function useAuthSessions(enabled: boolean) {
  return useQuery({
    queryKey: authKeys.sessions(),
    queryFn: ({ signal }) => fetchAuthSessions(signal),
    enabled,
  });
}

export function useLoginMutation() {
  return useMutation({
    mutationFn: loginWithPassword,
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutWebSession,
    onSettled: () => {
      sessionStore.getState().clear();
      shellStore.getState().closeMobileNavigation();
      void queryClient.cancelQueries();
      queryClient.clear();
      clearBrowserQueryClient();
    },
  });
}

export function useLogoutAllMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutAllWebSessions,
    onSuccess: async () => {
      sessionStore.getState().clear();
      shellStore.getState().closeMobileNavigation();
      await queryClient.cancelQueries();
      queryClient.clear();
      clearBrowserQueryClient();
    },
  });
}

export function useRevokeSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: revokeSession,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.sessions() });
    },
  });
}
