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
import { TextInput } from "@/components/forms/text-input";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { FormModal } from "@/components/ui/modal";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useClients } from "@/modules/clients/clients.hooks";
import { useCreateProjectMutation, useProjects } from "./projects.hooks";

export function ProjectsPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const clientsQuery = useClients(organizationId, Boolean(organizationId));
  const projectsQuery = useProjects(organizationId, Boolean(organizationId));
  const createProjectMutation = useCreateProjectMutation(organizationId);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [clientId, setClientId] = useState("");
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const projects = projectsQuery.data?.items ?? [];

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
        {createProjectMutation.isError ? <InlineFeedback title={getReasonCodeCopy(createProjectMutation.error, "No pudimos crear el proyecto.")} tone="danger" /> : null}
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
                    <ListItemDescription>{`${project.key} · Cliente ${project.clientId}`}</ListItemDescription>
                  </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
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
                onClick={() => {
                  createProjectMutation.mutate(
                    {
                      organizationId,
                      clientId,
                      key,
                      name,
                    },
                    {
                      onSuccess: () => {
                        setCreateOpen(false);
                        setClientId("");
                        setKey("");
                        setName("");
                      },
                    },
                  );
                }}
                variant="primary"
              >
                Crear proyecto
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
              <SelectField onChange={(event) => setClientId(event.target.value)} value={clientId}>
                <option value="">Selecciona un cliente</option>
                {(clientsQuery.data?.items ?? []).map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </SelectField>
            </FormField>
            <FormField label="Nombre" required>
              <TextInput onChange={(event) => setName(event.target.value)} ref={nameRef} value={name} />
            </FormField>
            <FormField label="Key" required>
              <TextInput onChange={(event) => setKey(event.target.value)} value={key} />
            </FormField>
          </div>
        </FormModal>
      </CardBody>
    </Card>
  );
}
