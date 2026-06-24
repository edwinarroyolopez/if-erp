import { useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataPageState } from "@/components/data-page/DataPageState";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
import { List, ListItemContent, ListItemDescription, ListItemMeta, ListItemTitle, ListRow } from "@/components/lists/list/List";
import { PermissionDeniedState } from "@/components/permissions/PermissionDeniedState";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { EmptyState } from "@/components/ui/empty-state";
import { getStatusTone } from "@/lib/domain/status-tone";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { accessScopeTypeSchema, type AccessRole, type AccessScopeType, type AccessUser } from "@/services/api/api-contracts";
import { useProjects } from "@/modules/projects/projects.hooks";
import { useAccessAssignments, useAccessUsers, useCreateRoleAssignmentMutation } from "@/modules/administration/access.hooks";
import { getAssignmentScopeCopy, getUserInitials } from "./access-page.utils";
import { UserCombobox } from "./UserCombobox";
import styles from "./AccessPage.module.css";

type AssignmentsWorkspaceProps = {
  organizationId: string;
  roles: AccessRole[];
};

type FeedbackState = {
  tone: "danger" | "success";
  title: string;
  description?: string;
} | null;

export function AssignmentsWorkspace({ organizationId, roles }: AssignmentsWorkspaceProps) {
  const [selectedUser, setSelectedUser] = useState<AccessUser | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedScopeType, setSelectedScopeType] = useState<AccessScopeType>("ORGANIZATION");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const roleSelectRef = useRef<HTMLSelectElement | null>(null);

  const assignmentsQuery = useAccessAssignments(organizationId, Boolean(organizationId));
  const usersQuery = useAccessUsers(organizationId, userSearch, Boolean(organizationId));
  const projectsQuery = useProjects(organizationId, Boolean(organizationId));
  const createAssignmentMutation = useCreateRoleAssignmentMutation(organizationId);

  const users = useMemo(() => usersQuery.data?.items ?? [], [usersQuery.data]);
  const assignments = useMemo(() => assignmentsQuery.data?.items ?? [], [assignmentsQuery.data]);
  const projects = useMemo(() => projectsQuery.data?.items ?? [], [projectsQuery.data]);
  const projectNameById = useMemo(() => new Map(projects.map((project) => [project.id, project.name] as const)), [projects]);
  const resolvedSelectedUser = useMemo(() => users.find((user) => user.id === selectedUser?.id) ?? selectedUser, [selectedUser, users]);

  const selectedAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.principalId === resolvedSelectedUser?.id),
    [assignments, resolvedSelectedUser],
  );
  const canSelectRole = Boolean(resolvedSelectedUser);
  const canSelectProject = canSelectRole && selectedScopeType === "PROJECT" && Boolean(selectedRoleId);

  const selectedRole = roles.find((role) => role.id === selectedRoleId);
  const selectedProject = projects.find((project) => project.id === selectedProjectId);
  const assignmentSummary = resolvedSelectedUser && selectedRole
    ? selectedScopeType === "PROJECT" && selectedProject
      ? `Asignaras ${selectedRole.name} a ${resolvedSelectedUser.displayName} en Proyecto ${selectedProject.name}.`
      : `Asignaras ${selectedRole.name} a ${resolvedSelectedUser.displayName} en toda la organizacion.`
    : null;

  const usersError = usersQuery.isError
    ? isPermissionDenied(usersQuery.error)
      ? "No tienes permiso para leer personas."
      : getReasonCodeCopy(usersQuery.error, "No pudimos cargar personas.")
    : null;

  const assignmentsError = assignmentsQuery.isError
    ? isPermissionDenied(assignmentsQuery.error)
      ? "No tienes permiso para ver las asignaciones existentes."
      : getReasonCodeCopy(assignmentsQuery.error, "No pudimos cargar las asignaciones de acceso.")
    : null;

  const assignDisabled =
    createAssignmentMutation.isPending ||
    !resolvedSelectedUser ||
    !selectedRoleId ||
    (selectedScopeType === "PROJECT" && !selectedProjectId);

  return (
    <Card>
      <CardHeader
        description="Busca a una persona, revisa sus accesos actuales y asigna un rol con el alcance correcto."
        title="Asignar acceso"
      />
      <CardBody className={styles.assignmentsCardBody}>
        {feedback ? <InlineFeedback compact description={feedback.description} title={feedback.title} tone={feedback.tone} /> : null}

        <div className={styles.assignmentForm}>
          <div className={styles.assignmentStep}>
            <span className={styles.assignmentStepLabel}>1. Usuario</span>
            <FormField label="Usuario" required>
              <UserCombobox
                error={usersError}
                loading={usersQuery.isPending}
                onSearch={setUserSearch}
                onSelect={(user) => {
                  setSelectedUser(user);
                  setSelectedRoleId("");
                  setSelectedScopeType("ORGANIZATION");
                  setSelectedProjectId("");
                  setFeedback(null);
                }}
                options={users}
                selectedUser={selectedUser}
              />
            </FormField>
          </div>

          {resolvedSelectedUser ? (
            <div className={styles.selectedUserCard}>
              <Avatar initials={getUserInitials(resolvedSelectedUser.displayName)} title={resolvedSelectedUser.displayName} />
              <div className={styles.selectedUserMeta}>
                <p className={styles.selectedUserName}>{resolvedSelectedUser.displayName}</p>
                <p className={styles.selectedUserEmail}>{resolvedSelectedUser.email}</p>
              </div>
              <Badge tone={getStatusTone(resolvedSelectedUser.status)}>{resolvedSelectedUser.status}</Badge>
            </div>
          ) : null}

          <div className={styles.assignmentStep}>
            <span className={styles.assignmentStepLabel}>2. Rol</span>
            <FormField label="Rol" required>
              <SelectField
                disabled={!canSelectRole}
                onChange={(event) => setSelectedRoleId(event.target.value)}
                ref={roleSelectRef}
                value={selectedRoleId}
              >
                <option value="">Selecciona un rol</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </SelectField>
            </FormField>
          </div>

          <div className={styles.assignmentStep}>
            <span className={styles.assignmentStepLabel}>3. Alcance</span>
            <SegmentedControl
              ariaLabel="Seleccionar alcance"
              items={[
                { value: "ORGANIZATION", label: "Organizacion" },
                { value: "PROJECT", label: "Proyecto" },
              ]}
              onChange={(value) => {
                setSelectedScopeType(accessScopeTypeSchema.parse(value));
                setSelectedProjectId("");
              }}
              value={selectedScopeType}
            />
          </div>

          {selectedScopeType === "PROJECT" ? (
            <div className={styles.assignmentStep}>
              <span className={styles.assignmentStepLabel}>4. Proyecto</span>
              {projectsQuery.isPending ? (
                <DataPageState description="Cargando proyectos disponibles para el alcance seleccionado." kind="loading" title="Proyectos" />
              ) : projectsQuery.isError ? (
                <InlineFeedback title={getReasonCodeCopy(projectsQuery.error, "No pudimos cargar proyectos.")} tone="danger" />
              ) : (
                <FormField label="Proyecto" required>
                  <SelectField disabled={!canSelectProject} onChange={(event) => setSelectedProjectId(event.target.value)} value={selectedProjectId}>
                    <option value="">Selecciona un proyecto</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
              )}
            </div>
          ) : null}

          {assignmentSummary ? (
            <div className={styles.assignmentStep}>
              <span className={styles.assignmentStepLabel}>5. Resumen</span>
              <div className={styles.assignmentSummary}>
                <p>{assignmentSummary}</p>
              </div>
            </div>
          ) : null}

          <div className={styles.assignmentStep}>
            <span className={styles.assignmentStepLabel}>6. Confirmar</span>
            <Button
              disabled={assignDisabled}
              onClick={() => {
                if (!resolvedSelectedUser || !selectedRoleId) {
                  return;
                }

                const scopeId = selectedScopeType === "PROJECT" ? selectedProjectId : organizationId;
                if (!scopeId) {
                  return;
                }

                createAssignmentMutation.mutate(
                  {
                    organizationId,
                    principalId: resolvedSelectedUser.id,
                    roleId: selectedRoleId,
                    scopeType: selectedScopeType,
                    scopeId,
                  },
                  {
                    onError: (error) => {
                      setFeedback({
                        tone: "danger",
                        title: getReasonCodeCopy(error, "No pudimos asignar el acceso."),
                      });
                    },
                    onSuccess: () => {
                      setFeedback({
                        tone: "success",
                        title: "Acceso asignado",
                        description: "La asignacion se guardo correctamente.",
                      });
                      setSelectedRoleId("");
                      setSelectedScopeType("ORGANIZATION");
                      setSelectedProjectId("");
                      roleSelectRef.current?.focus();
                    },
                  },
                );
              }}
              variant="primary"
            >
              {createAssignmentMutation.isPending ? "Asignando..." : "Asignar acceso"}
            </Button>
          </div>
        </div>

        {!resolvedSelectedUser ? (
          <EmptyState compact description="Selecciona una persona para revisar sus asignaciones actuales y otorgar nuevos accesos." title="Elige una persona" variant="search" />
        ) : assignmentsQuery.isPending ? (
          <DataPageState description="Cargando asignaciones actuales de la persona seleccionada." kind="loading" title="Accesos actuales" />
        ) : assignmentsError ? (
          isPermissionDenied(assignmentsQuery.error) ? (
            <PermissionDeniedState description="No tienes permiso para revisar las asignaciones actuales." />
          ) : (
            <InlineFeedback title={assignmentsError} tone="danger" />
          )
        ) : (
          <div className={styles.assignmentStep}>
            <div className={styles.assignmentListHeader}>
              <div>
                <h3>Accesos actuales</h3>
                <p>Solo se muestran las asignaciones de la persona seleccionada.</p>
              </div>
            </div>

            {selectedAssignments.length === 0 ? (
              <EmptyState compact description="Esta persona no tiene accesos asignados todavia." title="Sin asignaciones" variant="permissions" />
            ) : (
              <List aria-label="Asignaciones actuales" density="compact">
                {selectedAssignments.map((assignment) => (
                  <ListRow key={assignment.id}>
                    <ListItemContent>
                      <ListItemTitle>{assignment.roleName ?? assignment.roleKey ?? assignment.roleId}</ListItemTitle>
                      <ListItemDescription>{getAssignmentScopeCopy(assignment, organizationId, projectNameById)}</ListItemDescription>
                    </ListItemContent>
                    <ListItemMeta>
                      <Badge tone={getStatusTone(assignment.status)}>{assignment.status}</Badge>
                    </ListItemMeta>
                  </ListRow>
                ))}
              </List>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function isPermissionDenied(error: unknown) {
  return Boolean(
    error &&
      typeof error === "object" &&
      "statusCode" in error &&
      (error as { statusCode?: unknown }).statusCode === 403,
  );
}
