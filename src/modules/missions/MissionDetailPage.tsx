"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { FormField } from "@/components/forms/form-field";
import { TextInput } from "@/components/forms/text-input";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { useAuthCapabilities, useAuthMe } from "@/modules/auth/auth.hooks";
import { useMissionCommandMutation, useMission } from "./missions.hooks";

export function MissionDetailPage({ missionId }: { missionId: string }) {
  const missionQuery = useMission(missionId, true);
  const meQuery = useAuthMe(true);
  const capabilitiesQuery = useAuthCapabilities(true);
  const commands = useMissionCommandMutation(missionId);
  const [assignedPilotId, setAssignedPilotId] = useState("");
  const [rejectObservations, setRejectObservations] = useState("");
  const [pilotObservations, setPilotObservations] = useState("");
  const [reviewObservations, setReviewObservations] = useState("");
  const [cancelObservations, setCancelObservations] = useState("");
  const [failObservations, setFailObservations] = useState("");

  if (missionQuery.isPending) {
    return <DataPageState description="Cargando detalle real de la mision." kind="loading" title="Detalle de mision" />;
  }
  if (missionQuery.error && "statusCode" in missionQuery.error && missionQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de esta mision." />;
  }
  if (missionQuery.isError || !missionQuery.data) {
    return <DataPageState description="No pudimos cargar el detalle real de la mision." kind="error" onRetry={() => void missionQuery.refetch()} title="Detalle de mision" />;
  }

  const mission = missionQuery.data;
  const capabilities = capabilitiesQuery.data?.moduleCapabilities ?? [];
  const readOnly = meQuery.data?.session.readOnly ?? false;
  const currentUserId = meQuery.data?.user.id;
  const isAssignedPilot = mission.assignedPilotId === currentUserId;
  const canAssign = capabilities.includes("flight.request.assign");
  const canStart = capabilities.includes("flight.request.start") && isAssignedPilot;
  const canComplete = capabilities.includes("flight.request.complete") && isAssignedPilot;
  const canCancel = capabilities.includes("flight.request.cancel") && canAssign;
  const canUpload = capabilities.includes("flight.media.upload") && isAssignedPilot;
  const canReview = capabilities.includes("flight.observation.write") && !isAssignedPilot;
  const rejectAvailable = canStart && mission.status === "PLANNED" && mission.assignmentStatus === "ASSIGNED";

  const commandError = commands.assign.error ?? commands.accept.error ?? commands.reject.error ?? commands.start.error ?? commands.upload.error ?? commands.complete.error ?? commands.reviewClose.error ?? commands.cancel.error ?? commands.fail.error;

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <Card>
        <CardHeader
          description="REST es la fuente de verdad. Realtime solo invalida/refresca."
          title={mission.name}
        />
        <CardBody>
          {readOnly ? <InlineFeedback title="Sesion read-only: las mutaciones estan deshabilitadas." tone="warning" /> : null}
          {commandError ? <InlineFeedback title={getReasonCodeCopy(commandError, "No pudimos ejecutar la accion.")} tone="danger" /> : null}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Badge tone={getStatusTone(mission.status)}>{mission.status}</Badge>
            <Badge tone="neutral">{mission.assignmentStatus}</Badge>
            <Badge tone="neutral">{mission.reviewStatus}</Badge>
            <Badge tone="neutral">{mission.priority}</Badge>
          </div>
          <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
            <p>Key: <strong>{mission.key}</strong></p>
            <p>Proyecto: <strong>{mission.projectId}</strong></p>
            <p>Edificio: <strong>{mission.buildingName ?? "No registrado"}</strong></p>
            <p>Direccion: <strong>{mission.address ?? "No registrada"}</strong></p>
            <p>Agenda: <strong>{mission.scheduledWindow?.startsAt ? new Date(mission.scheduledWindow.startsAt).toLocaleString() : "No registrada"}</strong></p>
            <p>Piloto: <strong>{mission.assignedPilot?.displayName ?? mission.assignedPilotId ?? "Sin asignar"}</strong></p>
            <p>Observaciones CS: {mission.customerServiceObservations ?? "Sin observaciones"}</p>
            <p>Observaciones piloto: {mission.pilotObservations ?? "Sin observaciones"}</p>
            <p>Observaciones revision: {mission.reviewObservations ?? "Sin observaciones"}</p>
          </div>
        </CardBody>
      </Card>

      {canAssign ? (
        <Card>
          <CardHeader description="Asignar o reasignar antes de iniciar/completar." title="Asignacion" />
          <CardBody>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <TextInput onChange={(event) => setAssignedPilotId(event.target.value)} placeholder="User ID del piloto" value={assignedPilotId} />
              <Button disabled={readOnly || !assignedPilotId || ["IN_PROGRESS", "COMPLETED", "CANCELLED", "FAILED"].includes(mission.status)} loading={commands.assign.isPending} onClick={() => commands.assign.mutate({ missionId, assignedPilotId })} variant="primary">Asignar</Button>
              <Button disabled={readOnly || !canCancel || !["PLANNED", "READY"].includes(mission.status)} onClick={() => commands.cancel.mutate({ missionId, observations: cancelObservations || undefined })} variant="danger">Cancelar</Button>
            </div>
            <FormField label="Observacion cancelacion"><TextInput onChange={(event) => setCancelObservations(event.target.value)} value={cancelObservations} /></FormField>
          </CardBody>
        </Card>
      ) : null}

      {isAssignedPilot ? (
        <Card>
          <CardHeader description="Aceptar, iniciar, subir media y completar como piloto asignado." title="Operacion piloto" />
          <CardBody>
            <div style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button disabled={readOnly || !canStart || !(mission.status === "PLANNED" && mission.assignmentStatus === "ASSIGNED")} loading={commands.accept.isPending} onClick={() => commands.accept.mutate()} variant="primary">Aceptar</Button>
                <Button disabled={readOnly || !rejectAvailable || !rejectObservations} loading={commands.reject.isPending} onClick={() => commands.reject.mutate({ missionId, observations: rejectObservations })} variant="danger">Rechazar</Button>
                <Button disabled={readOnly || !canStart || !(mission.status === "READY" && mission.assignmentStatus === "ACCEPTED")} loading={commands.start.isPending} onClick={() => commands.start.mutate()} variant="primary">Iniciar</Button>
              </div>
              {!rejectAvailable && mission.status === "READY" && mission.assignmentStatus === "ACCEPTED" ? <InlineFeedback title="El rechazo posterior a la aceptacion esta bloqueado en MVP." tone="info" /> : null}
              <FormField label="Observacion de rechazo"><TextInput disabled={!rejectAvailable} onChange={(event) => setRejectObservations(event.target.value)} value={rejectObservations} /></FormField>
              <FormField label="Subir fotos/videos"><input accept="image/*,video/*" disabled={readOnly || !canUpload || mission.status !== "IN_PROGRESS"} onChange={(event) => { const file = event.target.files?.[0]; if (file) commands.upload.mutate({ missionId, file }); event.currentTarget.value = ""; }} type="file" /></FormField>
              <FormField label="Observaciones piloto"><TextInput onChange={(event) => setPilotObservations(event.target.value)} value={pilotObservations} /></FormField>
              <Button disabled={readOnly || !canComplete || mission.status !== "IN_PROGRESS" || mission.media.length === 0} loading={commands.complete.isPending} onClick={() => commands.complete.mutate({ missionId, pilotObservations: pilotObservations || undefined })} variant="primary">Completar</Button>
            </div>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardHeader description="Archivos originales almacenados en Cloudinary o placeholder contractual sin secretos." title="Media" />
        <CardBody>
          {mission.media.length === 0 ? <DataPageState description="El piloto debe subir al menos un archivo antes de finalizar." kind="empty" title="Sin media" /> : null}
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
            {mission.media.map((asset) => (
              <a href={asset.secureUrl} key={asset.id} rel="noreferrer" target="_blank" style={{ border: "1px solid var(--if-border-subtle)", borderRadius: 12, padding: 12 }}>
                <strong>{asset.resourceType}</strong>
                <p>{asset.originalFilename ?? asset.cloudinaryPublicId}</p>
              </a>
            ))}
          </div>
        </CardBody>
      </Card>

      {canReview ? (
        <Card>
          <CardHeader description="El piloto asignado no puede cerrar su propia revision." title="Revision Customer Service" />
          <CardBody>
            <FormField label="Observaciones de revision"><TextInput onChange={(event) => setReviewObservations(event.target.value)} value={reviewObservations} /></FormField>
            <Button disabled={readOnly || !(mission.status === "COMPLETED" && mission.reviewStatus === "PENDING_REVIEW")} loading={commands.reviewClose.isPending} onClick={() => commands.reviewClose.mutate({ missionId, reviewObservations })} variant="primary">Revisado y cerrado</Button>
          </CardBody>
        </Card>
      ) : null}

      {canComplete ? (
        <Card>
          <CardHeader description="Fallo operacional con observacion obligatoria." title="Fallar vuelo" />
          <CardBody>
            <FormField label="Observacion de fallo"><TextInput onChange={(event) => setFailObservations(event.target.value)} value={failObservations} /></FormField>
            <Button disabled={readOnly || !failObservations || !["READY", "IN_PROGRESS"].includes(mission.status)} loading={commands.fail.isPending} onClick={() => commands.fail.mutate({ missionId, observations: failObservations })} variant="danger">Marcar FAILED</Button>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}
