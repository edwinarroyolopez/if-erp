"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
import { TextareaField } from "@/components/forms/textarea-field";
import { TextInput } from "@/components/forms/text-input";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { FormModal } from "@/components/ui/modal";
import { getStatusTone } from "@/lib/domain/status-tone";
import { buildSlugKeyFromName, normalizeSlugKey } from "@/lib/domain/slug-key";
import { getReasonCodeCopy, getReasonCodeRequestId } from "@/lib/errors/reason-code-copy";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useClients } from "@/modules/clients/clients.hooks";
import type { ProjectKind } from "@/services/api/api-contracts";
import { useCreateProjectMutation, useProjects } from "./projects.hooks";

export function ProjectsPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const clientsQuery = useClients(organizationId, Boolean(organizationId));
  const projectsQuery = useProjects(organizationId, Boolean(organizationId));
  const createProjectMutation = useCreateProjectMutation(organizationId);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [projectKind, setProjectKind] = useState<ProjectKind>("CLIENT");
  const [clientId, setClientId] = useState("");
  const [key, setKey] = useState("");
  const [isKeyManual, setIsKeyManual] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [objective, setObjective] = useState("");
  const [startDate, setStartDate] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const projects = projectsQuery.data?.items ?? [];
  const canCreateProject = Boolean(
    organizationId &&
      buildSlugKeyFromName(name).trim() &&
      name.trim() &&
      (projectKind === "INTERNAL" || clientId),
  );

  if (projectsQuery.isPending) {
    return <DataPageState description="Cargando proyectos del contexto activo." kind="loading" title="Proyectos" />;
  }

  if (projectsQuery.error && "statusCode" in projectsQuery.error && projectsQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de proyectos." />;
  }

  if (projectsQuery.isError) {
    return <DataPageState description="No pudimos cargar proyectos reales desde el backend." kind="error" onRetry={() => void projectsQuery.refetch()} title="Proyectos" />;
  }

  return (
    <Card>
      <CardHeader
        action={
          <Button onClick={() => setCreateOpen(true)} variant="primary">
            Nuevo proyecto
          </Button>
        }
        description="Listado real del portafolio operativo."
        title="Proyectos"
      />
      <CardBody>
        {createProjectMutation.isError ? (
          <InlineFeedback
            description={getReasonCodeRequestId(createProjectMutation.error) ? `Request ID: ${getReasonCodeRequestId(createProjectMutation.error)}` : undefined}
            title={getReasonCodeCopy(createProjectMutation.error, "No pudimos crear el proyecto.")}
            tone="danger"
          />
        ) : null}
        {projects.length === 0 ? (
          <DataPageState description="Todavia no hay proyectos en esta organizacion activa." kind="empty" title="Sin proyectos" />
        ) : (
          <List>
            {projects.map((project) => (
                <ListRow key={project.id}>
                  <ListItemContent>
                    <ListItemTitle>
                      <Link href={`/projects/${project.id}`}>{project.name}</Link>
                    </ListItemTitle>
                    <ListItemDescription>
                      {`${project.key} · ${project.projectKind === "INTERNAL" ? "Interno" : `Cliente ${project.clientId ?? "sin cliente"}`}`}
                    </ListItemDescription>
                  </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
                  <Badge tone={getStatusTone(project.health)}>{project.health}</Badge>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        )}

        <FormModal
          description="Alta real de proyecto conectada al contrato actual de proyectos."
          footer={
            <>
              <Button onClick={() => setCreateOpen(false)} variant="ghost">
                Cancelar
              </Button>
               <Button
                 disabled={createProjectMutation.isPending || !canCreateProject}
                  onClick={() => {
                    createProjectMutation.mutate(
                     {
                       organizationId,
                       projectKind,
                       clientId: projectKind === "CLIENT" ? clientId : undefined,
                       key,
                       name,
                       description: description.trim() || undefined,
                       objective: objective.trim() || undefined,
                       startDate: startDate || undefined,
                       targetDate: targetDate || undefined,
                     },
                     {
                       onSuccess: () => {
                         setCreateOpen(false);
                          setProjectKind("CLIENT");
                          setClientId("");
                          setKey("");
                          setIsKeyManual(false);
                          setName("");
                         setDescription("");
                         setObjective("");
                         setStartDate("");
                         setTargetDate("");
                       },
                     },
                  );
                 }}
                 variant="primary"
               >
                 {createProjectMutation.isPending ? "Creando proyecto..." : "Crear proyecto"}
               </Button>
             </>
          }
          initialFocusRef={nameRef}
          onOpenChange={setCreateOpen}
          open={createOpen}
          title="Nuevo proyecto"
        >
          <div style={{ display: "grid", gap: "14px" }}>
            <FormField label="Cliente" required>
              <SelectField disabled={projectKind === "INTERNAL"} onChange={(event) => setClientId(event.target.value)} value={clientId}>
                <option value="">Selecciona un cliente</option>
                {(clientsQuery.data?.items ?? []).map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </SelectField>
            </FormField>
            <FormField label="Tipo de proyecto" required>
              <SelectField
                onChange={(event) => {
                  const nextKind = event.target.value as ProjectKind;
                  setProjectKind(nextKind);
                  if (nextKind === "INTERNAL") {
                    setClientId("");
                  }
                }}
                value={projectKind}
              >
                <option value="CLIENT">Cliente</option>
                <option value="INTERNAL">Interno</option>
              </SelectField>
            </FormField>
            <FormField label="Nombre" required>
              <TextInput
                onChange={(event) => {
                  const nextName = event.target.value;
                  setName(nextName);
                  if (!isKeyManual) {
                    setKey(buildSlugKeyFromName(nextName));
                  }
                }}
                ref={nameRef}
                value={name}
              />
            </FormField>
            <FormField
              description={
                isKeyManual
                  ? "Personalizada por el usuario. El backend la normaliza y valida contra duplicados."
                  : "Generada desde el nombre con la regla InflightOS."
              }
              label="Key"
              readOnly={!isKeyManual}
              required
            >
              <div style={{ display: "grid", gap: "8px", gridTemplateColumns: "minmax(0, 1fr) auto" }}>
                <TextInput
                  onChange={(event) => setKey(normalizeSlugKey(event.target.value))}
                  readOnly={!isKeyManual}
                  value={key}
                />
                <Button
                  onClick={() => {
                    setIsKeyManual((current) => !current);
                    if (isKeyManual) {
                      setKey(buildSlugKeyFromName(name));
                    }
                  }}
                  type="button"
                  variant="secondary"
                >
                  {isKeyManual ? "Usar generada" : "Editar"}
                </Button>
              </div>
            </FormField>
            <FormField label="Descripcion">
              <TextareaField onChange={(event) => setDescription(event.target.value)} rows={3} value={description} />
            </FormField>
            <FormField label="Objetivo">
              <TextareaField onChange={(event) => setObjective(event.target.value)} rows={3} value={objective} />
            </FormField>
            <div style={{ display: "grid", gap: "10px", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
              <FormField label="Fecha de inicio">
                <TextInput onChange={(event) => setStartDate(event.target.value)} type="date" value={startDate} />
              </FormField>
              <FormField label="Fecha objetivo">
                <TextInput onChange={(event) => setTargetDate(event.target.value)} type="date" value={targetDate} />
              </FormField>
            </div>
          </div>
        </FormModal>
      </CardBody>
    </Card>
  );
}
