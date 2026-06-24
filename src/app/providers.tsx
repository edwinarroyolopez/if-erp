"use client";

import type { ReactNode } from "react";
import { QueryProvider } from "@/lib/react-query/query-provider";
import { SessionBootstrap } from "@/modules/session/SessionBootstrap";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <SessionBootstrap>{children}</SessionBootstrap>
    </QueryProvider>
  );
}
