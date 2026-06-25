"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck, Eye, Sparkles, UserPlus, Users } from "lucide-react";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FormModal } from "@/components/ui/modal";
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

const plainEmailPattern = /^[^\s@<>()\[\]]+@[^\s@<>()\[\]]+\.[^\s@<>()\[\]]+$/;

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

const teamSections = [
  {
    id: "create",
    label: "Crear equipo",
    description: "Alta manual o generacion asistida por IA externa.",
    icon: UserPlus,
  },
  {
    id: "members",
    label: "Ver equipo",
    description: "Miembros, capacidad, estado y ajustes operativos.",
    icon: Users,
  },
] as const;

type TeamSection = (typeof teamSections)[number]["id"];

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
  const [activeSection, setActiveSection] = useState<TeamSection>("create");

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
      onSuccess: () => {
        setFeedback({ tone: "success", title: "Miembro agregado" });
        setActiveSection("members");
      },
      onError: (error) => setFeedback(toFeedback(error, "No se pudo agregar miembro.")),
    });
  }

  async function createGeneratedTeam(payloads: ProjectMembershipCreatePayload[]) {
    try {
      await Promise.all(payloads.map((payload) => createMutation.mutateAsync(payload)));
      setFeedback({
        tone: "success",
        title: "Equipo generado insertado",
        description: `${payloads.length} miembros creados desde JSON validado.`,
      });
      setActiveSection("members");
    } catch (error) {
      setFeedback(toFeedback(error, "No se pudo insertar el equipo generado."));
    }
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

      <nav className={styles.sectionNavigation} aria-label="Equipo">
        {teamSections.map((section) => {
          const Icon = section.icon;
          const metric = section.id === "create"
            ? "Manual + IA"
            : `${teamQuery.data.items.length} miembros · ${teamQuery.data.activeCapacity} h/semana`;
          return (
            <button
              aria-current={activeSection === section.id ? "page" : undefined}
              className={styles.sectionButton}
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              type="button"
            >
              <span className={styles.sectionIcon}><Icon aria-hidden="true" size={18} /></span>
              <span className={styles.sectionCopy}>
                <strong>{section.label}</strong>
                <small>{section.description}</small>
              </span>
              <span className={styles.sectionMetric}>{metric}</span>
            </button>
          );
        })}
      </nav>

      {activeSection === "create" ? (
        <div className={styles.createWorkspace}>
          <section className={styles.manualPanel} aria-labelledby="manual-team-heading">
            <div className={styles.panelHeaderRow}>
              <div>
                <p className={styles.panelEyebrow}>Alta directa</p>
                <h2 id="manual-team-heading">Crear empleado</h2>
                <span>Para agregar un miembro puntual sin generar JSON.</span>
              </div>
              <UserPlus aria-hidden="true" size={20} />
            </div>
            <ProjectTeamForm
              disabled={createMutation.isPending}
              onSubmit={createMember}
            />
          </section>
          <section className={styles.aiPanel} aria-labelledby="ai-team-heading">
            <div className={styles.panelHeaderRow}>
              <div>
                <p className={styles.panelEyebrow}>Generacion asistida</p>
                <h2 id="ai-team-heading">Crear varios con IA</h2>
                <span>Define cargos, copia el prompt, valida el JSON e inserta el equipo.</span>
              </div>
              <Sparkles aria-hidden="true" size={20} />
            </div>
            <ProjectTeamGenerator
              disabled={createMutation.isPending}
              onSubmit={createGeneratedTeam}
              projectKey={projectQuery.data.key}
            />
          </section>
        </div>
      ) : (
        <section className={styles.membersWorkspace} aria-labelledby="team-members-heading">
          <Card>
            <CardHeader
              action={<Button iconStart={<UserPlus aria-hidden="true" size={16} />} onClick={() => setActiveSection("create")} variant="primary">Crear empleados</Button>}
              title="Equipo operativo"
              description={`${teamQuery.data.items.length} miembros · ${teamQuery.data.activeCapacity} h/semana activas`}
            />
            <CardBody>
              <h2 className={styles.visuallyHidden} id="team-members-heading">Miembros del equipo operativo</h2>
              {teamQuery.data.items.length === 0 ? <ProjectTeamEmptyState onCreate={() => setActiveSection("create")} /> : null}
              <ProjectTeamList
                memberships={teamQuery.data.items}
                onActivate={activateMember}
                onDeactivate={deactivateMember}
                onUpdate={updateMember}
                updating={updateMutation.isPending || deactivateMutation.isPending || activateMutation.isPending}
              />
            </CardBody>
          </Card>
        </section>
      )}
    </div>
  );
}

type TeamPromptRow = {
  id: string;
  position: string;
  quantity: number;
};

export function ProjectTeamGenerator({
  disabled,
  onSubmit,
  projectKey,
}: {
  disabled: boolean;
  onSubmit: (payloads: ProjectMembershipCreatePayload[]) => Promise<void>;
  projectKey: string;
}) {
  const [rows, setRows] = useState<TeamPromptRow[]>([createPromptRow()]);
  const [roadmapContext, setRoadmapContext] = useState("");
  const [prompt, setPrompt] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [teamJson, setTeamJson] = useState("");
  const [issues, setIssues] = useState<string[]>([]);

  const validRows = rows.filter((row) => row.position.trim() && row.quantity > 0);
  const requestedMembers = validRows.reduce((total, row) => total + row.quantity, 0);

  function updateRow(id: string, updates: Partial<TeamPromptRow>) {
    setRows((currentRows) =>
      currentRows.map((row) => (row.id === id ? { ...row, ...updates } : row)),
    );
  }

  function removeRow(id: string) {
    setRows((currentRows) =>
      currentRows.length === 1 ? [createPromptRow()] : currentRows.filter((row) => row.id !== id),
    );
  }

  function generatePrompt() {
    if (validRows.length === 0) {
      setIssues(["Agrega al menos un cargo con cantidad mayor a 0."]);
      return;
    }
    setIssues([]);
    setPrompt(buildTeamPrompt(projectKey, validRows, roadmapContext));
    setCopyStatus("idle");
  }

  async function copyPrompt() {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  async function importTeam() {
    const result = parseGeneratedTeam(teamJson);
    if (!result.ok) {
      setIssues(result.issues);
      return;
    }
    setIssues([]);
    await onSubmit(result.members);
    setTeamJson("");
  }

  return (
    <div className={styles.generatorShell}>
      <section className={styles.generatorStep} aria-labelledby="team-composition-heading">
        <div className={styles.stepHeading}>
          <span>1</span>
          <div>
            <h2 id="team-composition-heading">Composicion</h2>
            <p>{requestedMembers > 0 ? `${requestedMembers} miembros solicitados` : "Agrega cargo y cantidad"}</p>
          </div>
        </div>
        <div className={styles.roleRows}>
          {rows.map((row, index) => (
            <div className={styles.promptRow} key={row.id}>
              <label className={styles.field}>
                Cargo solicitado
                <input
                  aria-label={`Cargo ${index + 1}`}
                  placeholder="Backend Developer"
                  value={row.position}
                  onChange={(event) => updateRow(row.id, { position: event.target.value })}
                />
              </label>
              <label className={styles.field}>
                Cantidad
                <input
                  aria-label={`Cantidad ${index + 1}`}
                  min={1}
                  type="number"
                  value={row.quantity}
                  onChange={(event) => updateRow(row.id, { quantity: Number(event.target.value) })}
                />
              </label>
              <Button type="button" variant="secondary" onClick={() => removeRow(row.id)}>
                Quitar
              </Button>
            </div>
          ))}
        </div>
        <div className={styles.composerActions}>
          <Button type="button" variant="secondary" onClick={() => setRows((currentRows) => [...currentRows, createPromptRow()])}>
            + Agregar cargo
          </Button>
          <Button iconStart={<Sparkles aria-hidden="true" size={16} />} type="button" variant="primary" onClick={generatePrompt}>
            Generar prompt
          </Button>
        </div>
        <details className={styles.optionalContext}>
          <summary>Usar datos del roadmap</summary>
          <label className={styles.field}>
            Contexto roadmap opcional
            <textarea
              placeholder="Pega aqui headcount, restricciones, seniority o fechas si el roadmap ya los define."
              rows={4}
              value={roadmapContext}
              onChange={(event) => setRoadmapContext(event.target.value)}
            />
          </label>
        </details>
      </section>

      <section className={styles.generatorStep} aria-labelledby="team-prompt-heading">
        <div className={styles.stepHeading}>
          <span>2</span>
          <div>
            <h2 id="team-prompt-heading">Prompt</h2>
            <p>{prompt ? "Listo para copiar" : "Se genera desde la composicion"}</p>
          </div>
        </div>
        {validRows.length > 0 ? (
          <div className={styles.compositionPreview} aria-label="Resumen de composicion solicitada">
            {validRows.map((row) => (
              <span key={row.id}>{row.quantity} x {row.position.trim()}</span>
            ))}
          </div>
        ) : (
          <p className={styles.stepEmpty}>Todavia no hay cargos validos.</p>
        )}
        <label className={styles.field}>
          Prompt para IA externa
          <textarea readOnly rows={8} value={prompt} placeholder="Genera el prompt despues de definir la composicion." />
        </label>
        <div className={styles.composerActions}>
          <Button iconStart={<ClipboardCheck aria-hidden="true" size={16} />} type="button" variant="secondary" disabled={!prompt} onClick={() => void copyPrompt()}>
            Copiar prompt
          </Button>
          <span className={styles.statusText} aria-live="polite">
            {copyStatus === "copied" ? "Prompt copiado." : null}
            {copyStatus === "failed" ? "No se pudo copiar; selecciona el texto manualmente." : null}
          </span>
        </div>
      </section>

      <section className={styles.generatorStep} aria-labelledby="team-import-heading">
        <div className={styles.stepHeading}>
          <span>3</span>
          <div>
            <h2 id="team-import-heading">Validar e insertar</h2>
            <p>Solo se crean miembros si el JSON cumple el contrato.</p>
          </div>
        </div>
        <label className={styles.field}>
          JSON devuelto por IA
          <textarea
            placeholder='{"members":[{"displayName":"Ada Lovelace","email":"ada@example.com","role":"ENGINEER","capacity":20,"status":"ACTIVE"}]}'
            rows={8}
            value={teamJson}
            onChange={(event) => setTeamJson(event.target.value)}
            aria-invalid={issues.length > 0}
            aria-describedby={issues.length > 0 ? "team-generator-errors" : undefined}
          />
        </label>
        {issues.length > 0 ? (
          <div className={styles.issueList} id="team-generator-errors" role="alert">
            {issues.map((issue) => <p key={issue}>{issue}</p>)}
          </div>
        ) : (
          <p className={styles.stepEmpty}>Acepta array directo o {"{ members: [...] }"}.</p>
        )}
        <Button iconStart={<Users aria-hidden="true" size={16} />} type="button" variant="primary" disabled={disabled || !teamJson.trim()} onClick={() => void importTeam()}>
          Validar e insertar equipo
        </Button>
      </section>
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
      <Button iconStart={<UserPlus aria-hidden="true" size={16} />} type="submit" variant="primary" disabled={disabled || displayName.trim().length < 2}>
        Agregar miembro
      </Button>
    </form>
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
          key={`${membership.id}-${membership.version}`}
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
  const [open, setOpen] = useState(false);
  const formId = `team-member-edit-${membership.id}`;

  function save() {
    onUpdate(membership, {
      expectedVersion: membership.version,
      displayName,
      email: email || undefined,
      role,
      capacity,
    });
  }

  return (
    <article className={styles.memberCard} data-role-tone={roleTone(membership.role)} data-status={membership.status}>
      <button
        aria-label={`Editar miembro ${membership.displayName}`}
        className={styles.memberCardButton}
        onClick={() => setOpen(true)}
        type="button"
      >
        <span className={styles.memberIdentity}>
          <span className={styles.rolePill}>{roleLabels[membership.role]}</span>
          <strong>{membership.displayName}</strong>
          <span>{membership.email ?? "Sin email"}</span>
        </span>
        <span className={styles.memberMeta}>
          <span className={styles.capacityPill}>{membership.capacity} h/semana</span>
          <span className={styles.versionPill}>v{membership.version}</span>
          <ProjectTeamStatusBadge status={membership.status} />
        </span>
      </button>
      <FormModal
        description={`${roleLabels[membership.role]} · ${membership.capacity} h/semana · v${membership.version}`}
        footer={
          <div className={styles.modalFooterActions}>
            {membership.status === "ACTIVE" ? (
              <Button type="button" variant="secondary" onClick={() => onDeactivate(membership)} disabled={updating}>Desactivar</Button>
            ) : (
              <Button type="button" variant="primary" onClick={() => onActivate(membership)} disabled={updating}>Activar</Button>
            )}
            <Button type="submit" form={formId} variant="primary" disabled={updating || displayName.trim().length < 2}>Guardar cambios</Button>
          </div>
        }
        onOpenChange={setOpen}
        open={open}
        size="lg"
        title={membership.displayName}
      >
        <div className={styles.memberModalContent} data-role-tone={roleTone(membership.role)}>
          <section className={styles.memberModalSummary}>
            <div>
              <span className={styles.modalEyebrow}>Miembro operativo</span>
              <p>Capacidad de ejecucion del proyecto. No concede permisos de plataforma.</p>
            </div>
            <div className={styles.memberModalBadges}>
              <span className={styles.rolePill}>{roleLabels[membership.role]}</span>
              <span className={styles.capacityPill}>{membership.capacity} h/semana</span>
              <ProjectTeamStatusBadge status={membership.status} />
            </div>
          </section>
          <form
            className={styles.memberModalForm}
            id={formId}
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <label className={styles.modalField}>
              <span>Nombre</span>
              <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
            </label>
            <label className={styles.modalField}>
              <span>Email</span>
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
            </label>
            <label className={styles.modalField}>
              <span>Rol operativo</span>
              <select value={role} onChange={(event) => setRole(event.target.value as ProjectMembershipRole)}>
                {roles.map((option) => <option key={option} value={option}>{roleLabels[option]}</option>)}
              </select>
            </label>
            <ProjectTeamCapacityField className={styles.modalField} value={capacity} onChange={setCapacity} />
          </form>
        </div>
      </FormModal>
    </article>
  );
}

export function ProjectTeamCapacityField({
  className,
  value,
  onChange,
}: {
  className?: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className={className ?? styles.field}>
      <span>Capacidad h/semana</span>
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

export function ProjectTeamEmptyState({ onCreate }: { onCreate?: () => void }) {
  return (
    <div className={styles.emptyState}>
      <Eye aria-hidden="true" size={22} />
      <h2>Sin equipo operativo</h2>
      <p>Agrega al menos un miembro activo con capacidad valida para desbloquear readiness final.</p>
      <span>Usa Crear equipo para alta manual o generacion con IA externa.</span>
      {onCreate ? <Button iconStart={<UserPlus aria-hidden="true" size={16} />} onClick={onCreate} variant="primary">Crear empleados</Button> : null}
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

function createPromptRow(): TeamPromptRow {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    position: "",
    quantity: 1,
  };
}

function buildTeamPrompt(projectKey: string, rows: TeamPromptRow[], roadmapContext: string) {
  const requestedTeam = rows
    .map((row) => `- ${row.quantity} x ${row.position.trim()}`)
    .join("\n");
  const optionalRoadmap = roadmapContext.trim()
    ? `\nContexto opcional del roadmap:\n${roadmapContext.trim()}\n`
    : "";

  return `Genera un equipo operativo para el proyecto ${projectKey}.\n\nComposicion solicitada:\n${requestedTeam}${optionalRoadmap}\nDevuelve exclusivamente JSON valido en una sola linea, sin markdown, sin bloque de codigo, sin explicaciones y sin texto adicional. Debe quedar listo para copiar y pegar directamente como JSON.\n\nContrato obligatorio:\n{\n  "members": [\n    {\n      "displayName": "Nombre Apellido",\n      "email": "nombre.apellido@example.com",\n      "role": "ENGINEER",\n      "capacity": 20,\n      "status": "ACTIVE"\n    }\n  ]\n}\n\nReglas:\n- Crea exactamente la cantidad de miembros solicitada por cada cargo.\n- Usa nombres humanos aleatorios y emails unicos plausibles.\n- Todos los valores deben ser texto plano.\n- El campo email debe contener solo la direccion de correo, por ejemplo: nombre.apellido@example.com.\n- No uses markdown dentro de ningun valor JSON.\n- No uses enlaces, mailto, HTML, corchetes ni parentesis en email.\n- role debe ser uno de: PROJECT_LEAD, PRODUCT_OWNER, ENGINEER, DESIGNER, QA, STAKEHOLDER, OBSERVER.\n- Para Backend Developer, Frontend Developer, Fullstack Developer, DevOps o cargos tecnicos usa role ENGINEER.\n- Para Product Owner usa PRODUCT_OWNER.\n- Para QA, Tester o Quality Analyst usa QA.\n- Para Project Manager, Lead o Scrum Master usa PROJECT_LEAD.\n- capacity debe ser entero entre 1 y 80 horas por semana; usa 20 por defecto si no hay otra indicacion.\n- status debe ser ACTIVE o PLANNED; usa ACTIVE por defecto.\n- No incluyas campos adicionales.\n\nDame el JSON en una linea, listo para copiar.`;
}

type GeneratedTeamParseResult =
  | { ok: true; members: ProjectMembershipCreatePayload[] }
  | { ok: false; issues: string[] };

function parseGeneratedTeam(rawJson: string): GeneratedTeamParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, issues: ["JSON invalido."] };
  }

  const source = Array.isArray(parsed)
    ? parsed
    : isRecord(parsed) && Array.isArray(parsed.members)
      ? parsed.members
      : null;

  if (!source) {
    return { ok: false, issues: ["El JSON debe ser un array o un objeto con members[]."] };
  }

  if (source.length === 0) {
    return { ok: false, issues: ["members[] debe tener al menos un miembro."] };
  }

  const members: ProjectMembershipCreatePayload[] = [];
  const issues: string[] = [];

  source.forEach((item, index) => {
    const path = `members[${index}]`;
    if (!isRecord(item)) {
      issues.push(`${path} debe ser un objeto.`);
      return;
    }

    const displayName = typeof item.displayName === "string" ? item.displayName.trim() : "";
    const email = typeof item.email === "string" ? item.email.trim() : undefined;
    const role = item.role;
    const capacity = typeof item.capacity === "number" ? item.capacity : NaN;
    const status = item.status ?? "ACTIVE";

    if (displayName.length < 2) issues.push(`${path}.displayName es requerido.`);
    if (email && !plainEmailPattern.test(email)) issues.push(`${path}.email debe ser texto plano valido.`);
    if (!isProjectMembershipRole(role)) issues.push(`${path}.role no es un rol permitido.`);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 80) {
      issues.push(`${path}.capacity debe ser entero entre 1 y 80.`);
    }
    if (status !== "ACTIVE" && status !== "PLANNED") {
      issues.push(`${path}.status debe ser ACTIVE o PLANNED.`);
    }

    if (
      displayName.length >= 2 &&
      (!email || plainEmailPattern.test(email)) &&
      isProjectMembershipRole(role) &&
      Number.isInteger(capacity) &&
      capacity >= 1 &&
      capacity <= 80 &&
      (status === "ACTIVE" || status === "PLANNED")
    ) {
      members.push({ displayName, email: email || undefined, role, capacity, status });
    }
  });

  if (issues.length > 0) return { ok: false, issues };
  return { ok: true, members };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProjectMembershipRole(value: unknown): value is ProjectMembershipRole {
  return typeof value === "string" && roles.includes(value as ProjectMembershipRole);
}

function roleTone(role: ProjectMembershipRole) {
  return String(roles.indexOf(role) % 7);
}
