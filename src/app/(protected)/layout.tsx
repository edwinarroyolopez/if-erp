import type { ReactNode } from "react";
import { ProtectedSessionGate } from "@/modules/session/ProtectedSessionGate";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <ProtectedSessionGate>{children}</ProtectedSessionGate>;
}
