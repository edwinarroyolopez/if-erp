"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { FormField } from "@/components/forms/form-field";
import { TextInput } from "@/components/forms/text-input";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { FormModal } from "@/components/ui/modal";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { useAuthMe } from "@/modules/auth/auth.hooks";
import { useClients, useCreateClientMutation } from "./clients.hooks";

export function ClientsPage() {
  const meQuery = useAuthMe(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const clientsQuery = useClients(organizationId, Boolean(organizationId));
  const createClientMutation = useCreateClientMutation(organizationId);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const clients = clientsQuery.data?.items ?? [];

  if (clientsQuery.isPending) {
    return <DataPageState description="Cargando clientes del contexto activo." kind="loading" title="Clientes" />;
  }

  if (clientsQuery.error && "statusCode" in clientsQuery.error && clientsQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de clientes." />;
  }

  if (clientsQuery.isError) {
    return <DataPageState description="No pudimos cargar clientes reales desde el backend." kind="error" onRetry={() => void clientsQuery.refetch()} title="Clientes" />;
  }

  return (
    <Card>
      <CardHeader
        action={
          <Button onClick={() => setCreateOpen(true)} variant="primary">
            Nuevo cliente
          </Button>
        }
        description="Listado real del CRM operativo conectado al backend."
        title="Clientes"
      />
      <CardBody>
        {createClientMutation.isError ? <InlineFeedback title={getReasonCodeCopy(createClientMutation.error, "No pudimos crear el cliente.")} tone="danger" /> : null}
        {clients.length === 0 ? (
          <DataPageState description="Todavia no hay clientes en esta organizacion activa." kind="empty" title="Sin clientes" />
        ) : (
          <List>
            {clients.map((client) => (
              <ListRow key={client.id}>
                <ListItemContent>
                  <ListItemTitle>{client.name}</ListItemTitle>
                  <ListItemDescription>{client.key}</ListItemDescription>
                </ListItemContent>
                <ListItemMeta>
                  <Badge tone={getStatusTone(client.status)}>{client.status}</Badge>
                </ListItemMeta>
              </ListRow>
            ))}
          </List>
        )}

        <FormModal
          description="Alta real de cliente sobre el contrato CRM existente."
          footer={
            <>
              <Button onClick={() => setCreateOpen(false)} variant="ghost">
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  createClientMutation.mutate(
                    {
                      organizationId,
                      key,
                      name,
                    },
                    {
                      onSuccess: () => {
                        setCreateOpen(false);
                        setKey("");
                        setName("");
                      },
                    },
                  );
                }}
                variant="primary"
              >
                Crear cliente
              </Button>
            </>
          }
          initialFocusRef={nameRef}
          onOpenChange={setCreateOpen}
          open={createOpen}
          title="Nuevo cliente"
        >
          <div style={{ display: "grid", gap: "14px" }}>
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
