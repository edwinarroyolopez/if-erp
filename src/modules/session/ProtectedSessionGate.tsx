"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { AppShell } from "@/components/app-shell/AppShell";
import { SessionBootstrapState } from "@/components/app-shell/SessionBootstrapState";
import { useAuthCapabilities, useAuthMe } from "@/modules/auth/auth.hooks";
import { configureApiClient } from "@/services/api/api-client";
import { useSessionStore } from "@/stores/session.store";
import { resolveSafeNextPath } from "./safe-next";

export function ProtectedSessionGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const status = useSessionStore((state) => state.status);
  const meQuery = useAuthMe(status === "authenticated");
  const capabilitiesQuery = useAuthCapabilities(status === "authenticated");
  const isSetupRoute = pathname.startsWith("/organization/setup");

  useEffect(() => {
    configureApiClient({
      onSessionInvalid: (error) => {
        const nextPath = resolveSafeNextPath(pathname);
        const searchParams = new URLSearchParams();

        if (nextPath) {
          searchParams.set("next", nextPath);
        }
        searchParams.set("session", "expired");
        if (error.requestId) {
          searchParams.set("requestId", error.requestId);
        }

        router.replace(`/login?${searchParams.toString()}`);
      },
    });
  }, [pathname, router]);

  useEffect(() => {
    if (status !== "anonymous") {
      return;
    }

    const nextPath = resolveSafeNextPath(pathname);
    router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
  }, [pathname, router, status]);

  useEffect(() => {
    if (status !== "authenticated" || !meQuery.data || isSetupRoute || meQuery.isFetching) {
      return;
    }

    if (!meQuery.data.session.activeOrganizationId) {
      router.replace("/organization/setup");
    }
  }, [isSetupRoute, meQuery.data, meQuery.isFetching, router, status]);

  if (status === "bootstrapping") {
    return <SessionBootstrapState />;
  }

  if (status === "anonymous") {
    return <SessionBootstrapState description="Te estamos redirigiendo al login seguro." title="Redirigiendo" />;
  }

  if (meQuery.isPending || capabilitiesQuery.isPending) {
    return <SessionBootstrapState description="Cargando tu sesion y capacidades activas." title="Preparando tu espacio" />;
  }

  if (meQuery.isError || capabilitiesQuery.isError || !meQuery.data || !capabilitiesQuery.data) {
    return (
      <SessionBootstrapState
        description="No pudimos cargar tu sesion activa. Reintenta para recuperar el contexto operativo."
        title="Sesion no disponible"
      >
        <InlineFeedback
          action={
            <Button
              onClick={() => {
                void meQuery.refetch();
                void capabilitiesQuery.refetch();
              }}
              variant="secondary"
            >
              Reintentar
            </Button>
          }
          title="No pudimos cargar tu sesion."
          tone="danger"
        />
      </SessionBootstrapState>
    );
  }

  if (!isSetupRoute && !meQuery.data.session.activeOrganizationId && meQuery.isFetching) {
    return <SessionBootstrapState description="Actualizando tu organizacion activa." title="Preparando tu espacio" />;
  }

  if (!isSetupRoute && !meQuery.data.session.activeOrganizationId) {
    return <SessionBootstrapState description="Estamos redirigiendo al setup de organizacion." title="Sin organizacion activa" />;
  }

  if (isSetupRoute) {
    return <>{children}</>;
  }

  return (
    <AppShell
      activeOrganizationId={meQuery.data.session.activeOrganizationId}
      capabilities={capabilitiesQuery.data.moduleCapabilities}
      readOnly={capabilitiesQuery.data.readOnly}
      userDisplayName={meQuery.data.user.displayName}
      userInitials={getInitials(meQuery.data.user.displayName)}
    >
      {children}
    </AppShell>
  );
}

function getInitials(displayName: string) {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
