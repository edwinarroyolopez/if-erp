"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { ConfirmModal } from "@/components/ui/modal/ConfirmModal";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy, getReasonCodeRequestId } from "@/lib/errors/reason-code-copy";
import { useAuthCapabilities } from "@/modules/auth/auth.hooks";
import { useCompleteMission, useMission } from "./missions.hooks";

export function MissionDetailPage({ missionId }: { missionId: string }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const missionQuery = useMission(missionId, true);
  const capabilitiesQuery = useAuthCapabilities(true);
  const completeMissionMutation = useCompleteMission(missionId);
  const canComplete = capabilitiesQuery.data?.moduleCapabilities.includes("flight.mission.complete") ?? false;

  if (missionQuery.isPending) {
    return <DataPageState description="Cargando detalle real de la mision." kind="loading" title="Detalle de mision" />;
  }

  if (missionQuery.error && "statusCode" in missionQuery.error && missionQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de esta mision." />;
  }

  if (missionQuery.isError || !missionQuery.data) {
    return <DataPageState description="No pudimos cargar el detalle real de la mision." kind="error" onRetry={() => void missionQuery.refetch()} title="Detalle de mision" />;
  }

  return (
    <Card>
      <CardHeader
        action={
          canComplete ? (
            <Button
              disabled={completeMissionMutation.isPending || !["READY", "IN_PROGRESS"].includes(missionQuery.data.status)}
              onClick={() => setConfirmOpen(true)}
              variant="primary"
            >
              Completar mision
            </Button>
          ) : undefined
        }
        description="Detalle operativo conectado al endpoint real de mision."
        title={missionQuery.data.name}
      />
      <CardBody>
        {completeMissionMutation.isError ? (
          <InlineFeedback
            description={getReasonCodeRequestId(completeMissionMutation.error) ? `Request ID: ${getReasonCodeRequestId(completeMissionMutation.error)}` : undefined}
            title={getReasonCodeCopy(completeMissionMutation.error, "No pudimos completar la mision.")}
            tone="danger"
          />
        ) : null}
        {completeMissionMutation.isSuccess ? (
          <InlineFeedback
            description={completeMissionMutation.data.eventId ? `Trace: ${completeMissionMutation.data.eventId}` : undefined}
            title={completeMissionMutation.data.alreadyCompleted ? "La mision ya estaba completada." : "La mision se completo correctamente."}
            tone="success"
          />
        ) : null}
        <p>
          Key: <strong>{missionQuery.data.key}</strong>
        </p>
        <p>
          Project ID: <strong>{missionQuery.data.projectId}</strong>
        </p>
        <Badge tone={getStatusTone(missionQuery.data.status)}>{missionQuery.data.status}</Badge>

        <ConfirmModal
          confirmLabel={completeMissionMutation.isPending ? "Completando..." : "Completar mision"}
          description="Esta accion cerrara la mision y disparara el flujo operativo siguiente."
          onConfirm={() => {
            completeMissionMutation.mutate(undefined, {
              onSuccess: () => {
                setConfirmOpen(false);
                void missionQuery.refetch();
              },
            });
          }}
          onOpenChange={setConfirmOpen}
          open={confirmOpen}
          title="Confirmar cierre de mision"
        />
      </CardBody>
    </Card>
  );
}
