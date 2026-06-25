"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { isApiError } from "@/services/api/api-error";
import type {
  ProjectMembership,
  ProjectMembershipRole,
  ProjectMembershipStatus,
  ProjectReadiness,
} from "@/services/api/api-contracts";
import {
  useActivateProjectMembership,
  useCreateProjectMembership,
  useDeactivateProjectMembership,
  useProject,
  useProjectReadiness,
  useProjectTeam,
  useUpdateProjectMembership,
} from "../projects.hooks";
import type {
  ProjectMembershipCreatePayload,
  ProjectMembershipUpdatePayload,
} from "../projects.service";
import styles from "./ProjectTeamPage.module.css";

const roles: ProjectMembershipRole[] = [
  "PROJECT_LEAD",
  "PRODUCT_OWNER",
  "ENGINEER",
  "DESIGNER",
  "QA",
  "STAKEHOLDER",
  "OBSERVER",
];

const roleLabels: Record<ProjectMembershipRole, string> = {
  PROJECT_LEAD: "Project Lead",
  PRODUCT_OWNER: "Product Owner",
  ENGINEER: "Engineer",
  DESIGNER: "Designer",
  QA: "QA",
  STAKEHOLDER: "Stakeholder",
  OBSERVER: "Observer",
};

const statusLabels: Record<ProjectMembershipStatus, string> = {
  PLANNED: "Planificado",
  ACTIVE: "Activo",
  INACTIVE: "Inactivo",
};

export function ProjectTeamPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const teamQuery = useProjectTeam(projectId, true);
  const readinessQuery = useProjectReadiness(projectId, true);
  const createMutation = useCreateProjectMembership(projectId);
  const updateMutation = useUpdateProjectMembership(projectId);
  const deactivateMutation = useDeactivateProjectMembership(projectId);
  const activateMutation = useActivateProjectMembership(projectId);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  if (projectQuery.isPending || teamQuery.isPending || readinessQuery.isPending) {
    return <DataPageState kind="loading" title="Equipo" description="Cargando equipo operativo real." />;
  }

  if (isForbidden(projectQuery.error) || isForbidden(teamQuery.error) || isForbidden(readinessQuery.error)) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de team para este proyecto." />;
  }

  if (projectQuery.isError || teamQuery.isError || readinessQuery.isError || !projectQuery.data || !teamQuery.data || !readinessQuery.data) {
    return (
      <DataPageState
        kind="error"
        title="Equipo"
        description={getReasonCodeCopy(
          teamQuery.error ?? readinessQuery.error ?? projectQuery.error,
          "No pudimos cargar el equipo operativo del proyecto.",
        )}
        onRetry={() => void teamQuery.refetch()}
      />
    );
  }

  function createMember(payload: ProjectMembershipCreatePayload) {
    createMutation.mutate(payload, {
      onSuccess: () => setFeedback({ tone: "success", title: "Miembro agregado" }),
      onError: (error) => setFeedback(toFeedback(error, "No se pudo agregar miembro.")),
    });
  }

  function updateMember(membership: ProjectMembership, payload: ProjectMembershipUpdatePayload) {
    updateMutation.mutate(
      { membershipId: membership.id, payload },
      {
        onSuccess: () => setFeedback({ tone: "success", title: "Miembro actualizado" }),
        onError: (error) => setFeedback(toFeedback(error, "No se pudo actualizar miembro.")),
      },
    );
  }

  function deactivateMember(membership: ProjectMembership) {
    if (!window.confirm(`Desactivar a ${membership.displayName}?`)) return;
    deactivateMutation.mutate(membership, {
      onSuccess: () => setFeedback({ tone: "warning", title: "Miembro desactivado" }),
      onError: (error) => setFeedback(toFeedback(error, "No se pudo desactivar miembro.")),
    });
  }

  function activateMember(membership: ProjectMembership) {
    activateMutation.mutate(membership, {
      onSuccess: () => setFeedback({ tone: "success", title: "Miembro activado" }),
      onError: (error) => setFeedback(toFeedback(error, "No se pudo activar miembro.")),
    });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <p>Project OS · Team</p>
          <h1>Equipo · {projectQuery.data.key}</h1>
          <span>Roles operativos y capacidad en horas por semana. No concede permisos de plataforma.</span>
        </div>
        <Button onClick={() => router.push(`/projects/${projectId}`)} variant="secondary">
          Volver al proyecto
        </Button>
      </header>

      {feedback ? <InlineFeedback title={feedback.title} description={feedback.description} tone={feedback.tone} /> : null}

      <ProjectTeamReadinessPanel readiness={readinessQuery.data} activeCapacity={teamQuery.data.activeCapacity} />

      <div className={styles.grid}>
        <ProjectTeamForm
          disabled={createMutation.isPending}
          onSubmit={createMember}
        />
        <Card>
          <CardHeader
            title="Equipo operativo"
            description={`${teamQuery.data.items.length} miembros · ${teamQuery.data.activeCapacity} h/semana activas`}
          />
          <CardBody>
            {teamQuery.data.items.length === 0 ? <ProjectTeamEmptyState /> : null}
            <ProjectTeamList
              memberships={teamQuery.data.items}
              onActivate={activateMember}
              onDeactivate={deactivateMember}
              onUpdate={updateMember}
              updating={updateMutation.isPending || deactivateMutation.isPending || activateMutation.isPending}
            />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export function ProjectTeamForm({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (payload: ProjectMembershipCreatePayload) => void;
}) {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ProjectMembershipRole>("ENGINEER");
  const [capacity, setCapacity] = useState(20);
  const [status, setStatus] = useState<Extract<ProjectMembershipStatus, "PLANNED" | "ACTIVE">>("ACTIVE");

  return (
    <Card>
      <CardHeader
        title="Agregar miembro"
        description="Capacity se expresa en horas por semana, rango 1..80."
      />
      <CardBody>
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit({ displayName, email: email || undefined, role, capacity, status });
            setDisplayName("");
            setEmail("");
            setCapacity(20);
            setStatus("ACTIVE");
          }}
        >
          <label className={styles.field}>
            Nombre
            <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
          </label>
          <label className={styles.field}>
            Email opcional
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
          </label>
          <label className={styles.field}>
            Rol operativo
            <select value={role} onChange={(event) => setRole(event.target.value as ProjectMembershipRole)}>
              {roles.map((option) => <option key={option} value={option}>{roleLabels[option]}</option>)}
            </select>
          </label>
          <ProjectTeamCapacityField value={capacity} onChange={setCapacity} />
          <label className={styles.field}>
            Estado inicial
            <select value={status} onChange={(event) => setStatus(event.target.value as Extract<ProjectMembershipStatus, "PLANNED" | "ACTIVE">)}>
              <option value="ACTIVE">Activo</option>
              <option value="PLANNED">Planificado</option>
            </select>
          </label>
          <Button type="submit" variant="primary" disabled={disabled || displayName.trim().length < 2}>
            Agregar miembro
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}

export function ProjectTeamList({
  memberships,
  onActivate,
  onDeactivate,
  onUpdate,
  updating,
}: {
  memberships: ProjectMembership[];
  onActivate: (membership: ProjectMembership) => void;
  onDeactivate: (membership: ProjectMembership) => void;
  onUpdate: (membership: ProjectMembership, payload: ProjectMembershipUpdatePayload) => void;
  updating: boolean;
}) {
  return (
    <div className={styles.list}>
      {memberships.map((membership) => (
        <ProjectTeamMemberCard
          key={membership.id}
          membership={membership}
          onActivate={onActivate}
          onDeactivate={onDeactivate}
          onUpdate={onUpdate}
          updating={updating}
        />
      ))}
    </div>
  );
}

export function ProjectTeamMemberCard({
  membership,
  onActivate,
  onDeactivate,
  onUpdate,
  updating,
}: {
  membership: ProjectMembership;
  onActivate: (membership: ProjectMembership) => void;
  onDeactivate: (membership: ProjectMembership) => void;
  onUpdate: (membership: ProjectMembership, payload: ProjectMembershipUpdatePayload) => void;
  updating: boolean;
}) {
  const [role, setRole] = useState<ProjectMembershipRole>(membership.role);
  const [capacity, setCapacity] = useState(membership.capacity);
  const [displayName, setDisplayName] = useState(membership.displayName);
  const [email, setEmail] = useState(membership.email ?? "");

  return (
    <article className={styles.memberCard} data-status={membership.status}>
      <div className={styles.memberHeader}>
        <div>
          <h2>{membership.displayName}</h2>
          <p>{membership.email ?? "Sin email"}</p>
        </div>
        <ProjectTeamStatusBadge status={membership.status} />
      </div>
      <div className={styles.memberFacts}>
        <span>{roleLabels[membership.role]}</span>
        <span>{membership.capacity} h/semana</span>
        <span>v{membership.version}</span>
      </div>
      <form
        className={styles.inlineForm}
        onSubmit={(event) => {
          event.preventDefault();
          onUpdate(membership, {
            expectedVersion: membership.version,
            displayName,
            email: email || undefined,
            role,
            capacity,
          });
        }}
      >
        <label className={styles.field}>
          Nombre
          <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
        </label>
        <label className={styles.field}>
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
        </label>
        <label className={styles.field}>
          Rol
          <select value={role} onChange={(event) => setRole(event.target.value as ProjectMembershipRole)}>
            {roles.map((option) => <option key={option} value={option}>{roleLabels[option]}</option>)}
          </select>
        </label>
        <ProjectTeamCapacityField value={capacity} onChange={setCapacity} />
        <div className={styles.actions}>
          <Button type="submit" variant="secondary" disabled={updating}>Guardar cambios</Button>
          {membership.status === "ACTIVE" ? (
            <Button type="button" variant="secondary" onClick={() => onDeactivate(membership)} disabled={updating}>Desactivar</Button>
          ) : (
            <Button type="button" variant="primary" onClick={() => onActivate(membership)} disabled={updating}>Activar</Button>
          )}
        </div>
      </form>
    </article>
  );
}

export function ProjectTeamCapacityField({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className={styles.field}>
      Capacidad h/semana
      <input
        aria-label="Capacidad h/semana"
        min={1}
        max={80}
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function ProjectTeamStatusBadge({ status }: { status: ProjectMembershipStatus }) {
  const tone: Record<ProjectMembershipStatus, BadgeTone> = {
    ACTIVE: "success",
    PLANNED: "warning",
    INACTIVE: "neutral",
  };
  return <Badge tone={tone[status]}>{statusLabels[status]}</Badge>;
}

export function ProjectTeamReadinessPanel({
  readiness,
  activeCapacity,
}: {
  readiness: ProjectReadiness;
  activeCapacity: number;
}) {
  const ready = readiness.status === "READY_TO_START";
  return (
    <Card>
      <CardHeader
        title="Readiness final"
        description="Team/capacity desbloquea READY_TO_START solo si el resto del Project OS ya esta preparado."
      />
      <CardBody className={styles.readiness}>
        <div className={styles.readinessTopline}>
          <Badge tone={ready ? "success" : "warning"}>{readiness.status}</Badge>
          <strong>{readiness.progress}%</strong>
          <span>{activeCapacity} h/semana activas</span>
        </div>
        {readiness.blockingReasons.length > 0 ? (
          <div>
            <strong>Bloqueos</strong>
            {readiness.blockingReasons.map((reason) => (
              <p key={reason.code}>{reason.code}: {reason.message}</p>
            ))}
          </div>
        ) : (
          <p>Equipo y capacidad listos. El proyecto puede iniciar ejecucion.</p>
        )}
        <div className={styles.signals}>
          {readiness.completedSignals.map((signal) => (
            <Badge key={signal.code} tone="info">{signal.code}</Badge>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

export function ProjectTeamEmptyState() {
  return (
    <div className={styles.emptyState}>
      <h2>Sin equipo operativo</h2>
      <p>Agrega al menos un miembro activo con capacidad valida para desbloquear readiness final.</p>
      <span>Usa “Agregar miembro” para definir rol operativo y horas por semana.</span>
    </div>
  );
}

type Feedback = {
  tone: "success" | "danger" | "info" | "warning";
  title: string;
  description?: string;
};

function isForbidden(error: unknown) {
  return isApiError(error) && error.statusCode === 403;
}

function toFeedback(error: unknown, fallback: string): Feedback {
  if (isApiError(error)) {
    return {
      tone: "danger",
      title: fallback,
      description: `${error.message}${error.requestId ? ` · requestId: ${error.requestId}` : ""}`,
    };
  }
  return { tone: "danger", title: fallback };
}
