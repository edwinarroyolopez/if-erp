"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
import { TextInput } from "@/components/forms/text-input";
import { FormModal } from "@/components/ui/modal";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { useAuthCapabilities, useAuthMe } from "@/modules/auth/auth.hooks";
import { useProjects } from "@/modules/projects/projects.hooks";
import { useCreateMissionMutation, useNotificationMutations, useNotifications, useMissions } from "./missions.hooks";
import { useMissionRealtime } from "./missions.realtime";

type MissionsPageProps = {
  projectId?: string;
  status?: string;
};

export function MissionsPage({ projectId = "", status = "" }: MissionsPageProps) {
  const router = useRouter();
  const meQuery = useAuthMe(true);
  const capabilitiesQuery = useAuthCapabilities(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const readOnly = meQuery.data?.session.readOnly ?? false;
  const canCreate = capabilitiesQuery.data?.moduleCapabilities.includes("flight.request.create") ?? false;
  const projectsQuery = useProjects(organizationId, Boolean(organizationId));
  const createMissionMutation = useCreateMissionMutation(organizationId);
  const notificationsQuery = useNotifications(organizationId, Boolean(organizationId));
  const notificationMutations = useNotificationMutations(organizationId);
  useMissionRealtime(organizationId, Boolean(organizationId));

  const nameRef = useRef<HTMLInputElement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newProjectId, setNewProjectId] = useState(projectId);
  const [newKey, setNewKey] = useState("");
  const [newName, setNewName] = useState("");
  const [buildingName, setBuildingName] = useState("");
  const [address, setAddress] = useState("");
  const [scheduledStartsAt, setScheduledStartsAt] = useState("");
  const [priority, setPriority] = useState<"LOW" | "NORMAL" | "HIGH" | "URGENT">("NORMAL");
  const [assignedPilotId, setAssignedPilotId] = useState("");
  const [observations, setObservations] = useState("");
  const missionsQuery = useMissions(
    organizationId,
    {
      projectId: projectId || undefined,
      status: status || undefined,
    },
    Boolean(organizationId),
  );
  const missions = missionsQuery.data?.items ?? [];

  if (missionsQuery.isPending) {
    return <DataPageState description="Cargando solicitudes de vuelo." kind="loading" title="Misiones" />;
  }

  if (missionsQuery.error && "statusCode" in missionsQuery.error && missionsQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de solicitudes de vuelo." />;
  }

  if (missionsQuery.isError) {
    return <DataPageState description="No pudimos cargar misiones reales desde el backend." kind="error" onRetry={() => void missionsQuery.refetch()} title="Misiones" />;
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <Card>
        <CardHeader
          action={
            canCreate ? (
              <Button disabled={readOnly} onClick={() => setCreateOpen(true)} variant="primary">
                Nueva solicitud de vuelo
              </Button>
            ) : undefined
          }
          description="Solicitudes y vuelos operativos dentro del dominio Mission. Toda solicitud nueva inicia en PLANNED."
          title="Misiones"
        />
        <CardBody>
          {readOnly ? <InlineFeedback title="Sesion read-only: las mutaciones estan deshabilitadas." tone="warning" /> : null}
          {createMissionMutation.isError ? <InlineFeedback title={getReasonCodeCopy(createMissionMutation.error, "No pudimos crear la solicitud.")} tone="danger" /> : null}
          <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <FormField label="Estado">
              <SelectField
                onChange={(event) => {
                  const nextStatus = event.target.value;
                  const params = new URLSearchParams();
                  if (projectId) params.set("projectId", projectId);
                  if (nextStatus) params.set("status", nextStatus);
                  router.replace(`/missions${params.size ? `?${params.toString()}` : ""}`);
                }}
                value={status}
              >
                <option value="">Todos</option>
                <option value="PLANNED">PLANNED</option>
                <option value="READY">READY</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
                <option value="FAILED">FAILED</option>
              </SelectField>
            </FormField>

            <FormField label="Proyecto">
              <SelectField
                onChange={(event) => {
                  const nextProjectId = event.target.value;
                  const params = new URLSearchParams();
                  if (nextProjectId) params.set("projectId", nextProjectId);
                  if (status) params.set("status", status);
                  router.replace(`/missions${params.size ? `?${params.toString()}` : ""}`);
                }}
                value={projectId}
              >
                <option value="">Todos</option>
                {(projectsQuery.data?.items ?? []).map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </SelectField>
            </FormField>
          </div>

          {missions.length === 0 ? (
            <DataPageState description="No hay solicitudes que coincidan con los filtros activos." kind="empty" title="Sin misiones" />
          ) : (
            <List>
              {missions.map((mission) => (
                <ListRow key={mission.id}>
                  <ListItemContent>
                    <ListItemTitle><Link href={`/missions/${mission.id}`}>{mission.name}</Link></ListItemTitle>
                    <ListItemDescription>
                      {mission.key} · {mission.scheduledWindow?.startsAt ? new Date(mission.scheduledWindow.startsAt).toLocaleString() : "Sin agenda"} · Piloto: {mission.assignedPilot?.displayName ?? mission.assignedPilotId ?? "Sin asignar"}
                    </ListItemDescription>
                  </ListItemContent>
                  <ListItemMeta>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                      <Badge tone={getStatusTone(mission.status)}>{mission.status}</Badge>
                      <Badge tone="neutral">{mission.assignmentStatus}</Badge>
                      <Badge tone="neutral">{mission.reviewStatus}</Badge>
                      <Badge tone="neutral">{mission.priority}</Badge>
                    </div>
                  </ListItemMeta>
                </ListRow>
              ))}
            </List>
          )}

          <FormModal
            description="Crea una solicitud de vuelo. El backend fuerza status PLANNED y reviewStatus NOT_READY."
            footer={
              <>
                <Button onClick={() => setCreateOpen(false)} variant="ghost">Cancelar</Button>
                <Button
                  disabled={readOnly || !newProjectId || !newKey || !newName || !buildingName || !address || !scheduledStartsAt}
                  loading={createMissionMutation.isPending}
                  onClick={() => {
                    createMissionMutation.mutate(
                      {
                        organizationId,
                        projectId: newProjectId,
                        key: newKey,
                        name: newName,
                        buildingName,
                        address,
                        scheduledWindow: { startsAt: new Date(scheduledStartsAt).toISOString() },
                        priority,
                        customerServiceObservations: observations || undefined,
                        assignedPilotId: assignedPilotId || undefined,
                      },
                      {
                        onSuccess: () => {
                          setCreateOpen(false);
                          setNewKey("");
                          setNewName("");
                          setBuildingName("");
                          setAddress("");
                          setScheduledStartsAt("");
                          setAssignedPilotId("");
                          setObservations("");
                        },
                      },
                    );
                  }}
                  variant="primary"
                >
                  Crear solicitud
                </Button>
              </>
            }
            initialFocusRef={nameRef}
            onOpenChange={setCreateOpen}
            open={createOpen}
            title="Nueva solicitud de vuelo"
          >
            <div style={{ display: "grid", gap: "14px" }}>
              <FormField label="Proyecto" required><SelectField onChange={(event) => setNewProjectId(event.target.value)} value={newProjectId}><option value="">Selecciona un proyecto</option>{(projectsQuery.data?.items ?? []).map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</SelectField></FormField>
              <FormField label="Nombre" required><TextInput onChange={(event) => setNewName(event.target.value)} ref={nameRef} value={newName} /></FormField>
              <FormField label="Key" required><TextInput onChange={(event) => setNewKey(event.target.value)} value={newKey} /></FormField>
              <FormField label="Edificio" required><TextInput onChange={(event) => setBuildingName(event.target.value)} value={buildingName} /></FormField>
              <FormField label="Direccion" required><TextInput onChange={(event) => setAddress(event.target.value)} value={address} /></FormField>
              <FormField label="Agenda local" required><TextInput onChange={(event) => setScheduledStartsAt(event.target.value)} type="datetime-local" value={scheduledStartsAt} /></FormField>
              <FormField label="Prioridad"><SelectField onChange={(event) => setPriority(event.target.value as typeof priority)} value={priority}><option value="LOW">LOW</option><option value="NORMAL">NORMAL</option><option value="HIGH">HIGH</option><option value="URGENT">URGENT</option></SelectField></FormField>
              <FormField label="Piloto asignado opcional"><TextInput onChange={(event) => setAssignedPilotId(event.target.value)} placeholder="User ID del piloto" value={assignedPilotId} /></FormField>
              <FormField label="Observaciones"><TextInput onChange={(event) => setObservations(event.target.value)} value={observations} /></FormField>
            </div>
          </FormModal>
        </CardBody>
      </Card>

      <Card>
        <CardHeader action={<Button disabled={notificationMutations.markAllRead.isPending} onClick={() => notificationMutations.markAllRead.mutate()} variant="ghost">Marcar leidas</Button>} description="Persistentes e in-app; no reemplazan REST." title="Notificaciones" />
        <CardBody>
          {(notificationsQuery.data?.items ?? []).length === 0 ? <DataPageState description="No hay notificaciones persistentes." kind="empty" title="Sin notificaciones" /> : null}
          <List>
            {(notificationsQuery.data?.items ?? []).map((notification) => (
              <ListRow key={notification.id}>
                <ListItemContent>
                  <ListItemTitle><Link href={`/missions/${notification.resourceId}`}>{notification.title}</Link></ListItemTitle>
                  <ListItemDescription>{notification.body}</ListItemDescription>
                </ListItemContent>
                <ListItemMeta>
                  <Button disabled={Boolean(notification.readAt)} onClick={() => notificationMutations.markRead.mutate(notification.id)} size="sm" variant="ghost">{notification.readAt ? "Leida" : "Marcar"}</Button>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        </CardBody>
      </Card>
    </div>
  );
}
