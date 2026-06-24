import { EmptyState } from "@/components/ui/empty-state";

export function PermissionDeniedState({
  title = "No tienes acceso a esta vista",
  description = "InflightOS confirmo la sesion, pero tus capacidades actuales no cubren esta superficie.",
}: {
  title?: string;
  description?: string;
}) {
  return <EmptyState description={description} title={title} variant="permissions" />;
}
