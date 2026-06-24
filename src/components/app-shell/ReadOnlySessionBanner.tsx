import { InlineFeedback } from "@/components/feedback/inline-feedback";

export function ReadOnlySessionBanner() {
  return (
    <InlineFeedback
      title="Sesion de solo lectura"
      description="Puedes navegar y revisar datos, pero las acciones de escritura estan deshabilitadas mientras esta sesion siga en modo read-only."
      tone="warning"
    />
  );
}
