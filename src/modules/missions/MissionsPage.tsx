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
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useProjects } from "@/modules/projects/projects.hooks";
import { useCreateMissionMutation, useMissions } from "./missions.hooks";

type MissionsPageProps = {
  projectId?: string;
  status?: string;
};

export function MissionsPage({ projectId = "", status = "" }: MissionsPageProps) {
  const router = useRouter();
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const projectsQuery = useProjects(organizationId, Boolean(organizationId));
  const createMissionMutation = useCreateMissionMutation(organizationId);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newProjectId, setNewProjectId] = useState(projectId);
  const [newKey, setNewKey] = useState("");
  const [newName, setNewName] = useState("");
  const [newStatus, setNewStatus] = useState("READY");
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
    return <DataPageState description="Cargando misiones activas y completadas." kind="loading" title="Misiones" />;
  }

  if (missionsQuery.error && "statusCode" in missionsQuery.error && missionsQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de misiones." />;
  }

  if (missionsQuery.isError) {
    return <DataPageState description="No pudimos cargar misiones reales desde el backend." kind="error" onRetry={() => void missionsQuery.refetch()} title="Misiones" />;
  }

  return (
    <Card>
      <CardHeader
        action={
          <Button onClick={() => setCreateOpen(true)} variant="primary">
            Nueva mision
          </Button>
        }
        description="Misiones filtradas por estado y proyecto usando search params reales."
        title="Misiones"
      />
      <CardBody>
        {createMissionMutation.isError ? <InlineFeedback title={getReasonCodeCopy(createMissionMutation.error, "No pudimos crear la mision.")} tone="danger" /> : null}
        <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <FormField label="Estado">
            <SelectField
              onChange={(event) => {
                const nextStatus = event.target.value;
                const params = new URLSearchParams();
                if (projectId) {
                  params.set("projectId", projectId);
                }
                if (nextStatus) {
                  params.set("status", nextStatus);
                }
                router.replace(`/missions${params.size ? `?${params.toString()}` : ""}`);
              }}
              value={status}
            >
              <option value="">Todos</option>
              <option value="DRAFT">DRAFT</option>
              <option value="PLANNED">PLANNED</option>
              <option value="READY">READY</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
            </SelectField>
          </FormField>

          <FormField label="Proyecto">
            <SelectField
              onChange={(event) => {
                const nextProjectId = event.target.value;
                const params = new URLSearchParams();
                if (nextProjectId) {
                  params.set("projectId", nextProjectId);
                }
                if (status) {
                  params.set("status", status);
                }
                router.replace(`/missions${params.size ? `?${params.toString()}` : ""}`);
              }}
              value={projectId}
            >
              <option value="">Todos</option>
              {(projectsQuery.data?.items ?? []).map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </SelectField>
          </FormField>
        </div>

        {missions.length === 0 ? (
          <DataPageState description="No hay misiones que coincidan con los filtros activos." kind="empty" title="Sin misiones" />
        ) : (
          <List>
            {missions.map((mission) => (
              <ListRow key={mission.id}>
                <ListItemContent>
                  <ListItemTitle>
                    <Link href={`/missions/${mission.id}`}>{mission.name}</Link>
                  </ListItemTitle>
                  <ListItemDescription>{mission.key}</ListItemDescription>
                </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(mission.status)}>{mission.status}</Badge>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        )}

        <FormModal
          description="Alta real de mision sobre el modulo flight-ops existente."
          footer={
            <>
              <Button onClick={() => setCreateOpen(false)} variant="ghost">
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  createMissionMutation.mutate(
                    {
                      organizationId,
                      projectId: newProjectId,
                      key: newKey,
                      name: newName,
                      status: newStatus as "DRAFT" | "PLANNED" | "READY" | "IN_PROGRESS",
                    },
                    {
                      onSuccess: () => {
                        setCreateOpen(false);
                        setNewKey("");
                        setNewName("");
                        setNewStatus("READY");
                      },
                    },
                  );
                }}
                variant="primary"
              >
                Crear mision
              </Button>
            </>
          }
          initialFocusRef={nameRef}
          onOpenChange={setCreateOpen}
          open={createOpen}
          title="Nueva mision"
        >
          <div style={{ display: "grid", gap: "14px" }}>
            <FormField label="Proyecto" required>
              <SelectField onChange={(event) => setNewProjectId(event.target.value)} value={newProjectId}>
                <option value="">Selecciona un proyecto</option>
                {(projectsQuery.data?.items ?? []).map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </SelectField>
            </FormField>
            <FormField label="Nombre" required>
              <TextInput onChange={(event) => setNewName(event.target.value)} ref={nameRef} value={newName} />
            </FormField>
            <FormField label="Key" required>
              <TextInput onChange={(event) => setNewKey(event.target.value)} value={newKey} />
            </FormField>
            <FormField label="Estado inicial" required>
              <SelectField onChange={(event) => setNewStatus(event.target.value)} value={newStatus}>
                <option value="DRAFT">DRAFT</option>
                <option value="PLANNED">PLANNED</option>
                <option value="READY">READY</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
              </SelectField>
            </FormField>
          </div>
        </FormModal>
      </CardBody>
    </Card>
  );
}
