"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { refreshAccessToken } from "@/services/api/api-client";
import { sessionStore, useSessionStore } from "@/stores/session.store";

export function SessionBootstrap({ children }: { children: ReactNode }) {
  const status = useSessionStore((state) => state.status);

  useEffect(() => {
    if (status !== "bootstrapping") {
      return;
    }

    let cancelled = false;

    refreshAccessToken()
      .then((result) => {
        if (cancelled) {
          return;
        }

        if (sessionStore.getState().status !== "bootstrapping") {
          return;
        }

        sessionStore.getState().setAuthenticated(result.accessToken);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        if (sessionStore.getState().status !== "bootstrapping") {
          return;
        }

        sessionStore.getState().setAnonymous();
      });

    return () => {
      cancelled = true;
    };
  }, [status]);

  return children;
}
