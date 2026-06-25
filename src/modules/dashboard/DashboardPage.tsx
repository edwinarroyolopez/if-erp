"use client";

import Link from "next/link";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { LoadingState } from "@/components/feedback/loading-state";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuthCapabilities, useAuthMe } from "@/modules/auth/auth.hooks";
import { useClients } from "@/modules/clients/clients.hooks";
import { useProjects } from "@/modules/projects/projects.hooks";
import { useMissions } from "@/modules/missions/missions.hooks";
import { useMediaBatches } from "@/modules/image-ops/media-batches.hooks";
import { useDeliverables } from "@/modules/deliverables/deliverables.hooks";
import { useInvoiceRequests } from "@/modules/finance/invoice-requests.hooks";
import styles from "./DashboardPage.module.css";

export function DashboardPage() {
  const meQuery = useAuthMe(true);
  const capabilitiesQuery = useAuthCapabilities(true);
  const organizationId = meQuery.data?.session.activeOrganizationId ?? "";
  const queriesEnabled = Boolean(organizationId);
  const clientsQuery = useClients(organizationId, queriesEnabled);
  const projectsQuery = useProjects(organizationId, queriesEnabled);
  const missionsQuery = useMissions(organizationId, {}, queriesEnabled);
  const mediaBatchesQuery = useMediaBatches(organizationId, queriesEnabled);
  const deliverablesQuery = useDeliverables(organizationId, queriesEnabled);
  const invoiceRequestsQuery = useInvoiceRequests(organizationId, queriesEnabled);
  const quickLinks = [
    { href: "/clients", label: "Clientes", enabled: capabilitiesQuery.data?.moduleCapabilities.includes("crm.client.read") },
    { href: "/projects", label: "Proyectos", enabled: capabilitiesQuery.data?.moduleCapabilities.includes("projects.project.read") },
    { href: "/missions", label: "Misiones", enabled: capabilitiesQuery.data?.moduleCapabilities.includes("flight.request.read") },
    { href: "/media-batches", label: "Media batches", enabled: capabilitiesQuery.data?.moduleCapabilities.includes("image.media_batch.read") },
  ].filter((item) => item.enabled);

  return (
    <div className={styles.page}>
      <Card>
        <CardHeader
          description="Resumen operativo real del contexto activo. Cada bloque consulta su contrato de backend por separado."
          title="Dashboard"
        />
        <CardBody className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>Usuario</p>
            <strong>{meQuery.data?.user.displayName ?? "Cargando..."}</strong>
          </div>
          <div>
            <p className={styles.eyebrow}>Organizacion activa</p>
            <strong>{organizationId || "Sin organizacion activa"}</strong>
          </div>
          <div>
            <p className={styles.eyebrow}>Quick links</p>
            <div className={styles.links}>
              {quickLinks.map((link) => (
                <Link href={link.href} key={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      <div className={styles.grid}>
        <MetricCard
          description="Entidades CRM en la organizacion activa."
          empty="No hay clientes activos todavia."
          error="No pudimos leer clientes."
          href="/clients"
          label="Clientes"
          query={clientsQuery}
          value={clientsQuery.data?.items.length}
        />
        <MetricCard
          description="Portafolio operativo real."
          empty="No hay proyectos todavia."
          error="No pudimos leer proyectos."
          href="/projects"
          label="Proyectos"
          query={projectsQuery}
          value={projectsQuery.data?.items.length}
        />
        <MetricCard
          description="Misiones de vuelo en el contexto activo."
          empty="No hay misiones todavia."
          error="No pudimos leer misiones."
          href="/missions"
          label="Misiones"
          query={missionsQuery}
          value={missionsQuery.data?.items.length}
        />
        <MetricCard
          description="Flujo de ingest y procesamiento de imagen."
          empty="No hay media batches todavia."
          error="No pudimos leer media batches."
          href="/media-batches"
          label="Media batches"
          query={mediaBatchesQuery}
          value={mediaBatchesQuery.data?.items.length}
        />
        <MetricCard
          description="Entregables en revision o cerrados."
          empty="No hay entregables todavia."
          error="No pudimos leer entregables."
          href="/deliverables"
          label="Entregables"
          query={deliverablesQuery}
          value={deliverablesQuery.data?.items.length}
        />
        <MetricCard
          description="Solicitudes de factura pendientes o aprobadas."
          empty="No hay solicitudes de factura todavia."
          error="No pudimos leer solicitudes de factura."
          href="/invoice-requests"
          label="Facturas"
          query={invoiceRequestsQuery}
          value={invoiceRequestsQuery.data?.items.length}
        />
      </div>
    </div>
  );
}

function MetricCard({
  description,
  empty,
  error,
  href,
  label,
  query,
  value,
}: {
  label: string;
  description: string;
  empty: string;
  error: string;
  href: string;
  query: { isPending: boolean; isError: boolean; refetch: () => Promise<unknown> };
  value?: number;
}) {
  return (
    <Card>
      <CardHeader title={label} description={description} />
      <CardBody className={styles.metricCard}>
        {query.isPending ? <LoadingState compact title="Cargando" /> : null}
        {query.isError ? <InlineFeedback title={error} tone="danger" /> : null}
        {!query.isPending && !query.isError && value === 0 ? <EmptyState compact description={empty} title="Sin datos" variant="cards" /> : null}
        {!query.isPending && !query.isError && (value ?? 0) > 0 ? <strong className={styles.metricValue}>{value}</strong> : null}
        <Link href={href}>Abrir {label.toLowerCase()}</Link>
      </CardBody>
    </Card>
  );
}
