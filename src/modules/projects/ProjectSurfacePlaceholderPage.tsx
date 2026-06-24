"use client";

import { useEffect, useState } from "react";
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
import { SelectionControl } from "@/components/forms/selection-control";
import { TextareaField } from "@/components/forms/textarea-field";
import { TextInput } from "@/components/forms/text-input";
import { getReasonCodeCopy } from "@/lib/errors/reason-code-copy";
import { getStatusTone } from "@/lib/domain/status-tone";
import type {
  ProjectDocumentation,
  ProjectDocumentationChecklistItem,
  ProjectDocumentationUpdatePayload,
  ProjectRoadmap,
  ProjectRoadmapUpdatePayload,
} from "@/services/api/api-contracts";
import {
  useProject,
  useProjectDocumentation,
  useProjectRoadmap,
  useUpdateProjectDocumentation,
  useUpdateProjectRoadmap,
} from "./projects.hooks";

type SurfaceKey = "documentation" | "roadmap";

type FeedbackState = {
  tone: "info" | "success" | "warning" | "danger";
  title: string;
  description?: string;
};

type ChecklistFormItem = Pick<
  ProjectDocumentationChecklistItem,
  "id" | "text" | "required" | "completed"
>;

const DOCUMENTATION_STATUS_OPTIONS = ["DRAFT", "IN_REVIEW", "APPROVED", "SUPERSEDED"] as const;
const DOCUMENTATION_PAGE_TYPES = [
  "OVERVIEW",
  "OBJECTIVES",
  "SCOPE",
  "TECHNOLOGIES",
  "ARCHITECTURE",
  "TEAM",
  "RISKS",
  "DEPENDENCIES",
  "DELIVERABLES",
  "DECISIONS",
  "CUSTOM",
] as const;
const ROADMAP_STATUS_OPTIONS = ["DRAFT", "PLANNING", "ACTIVE", "REVIEW", "ARCHIVED"] as const;
type DocumentationStatus = (typeof DOCUMENTATION_STATUS_OPTIONS)[number];
type RoadmapStatus = (typeof ROADMAP_STATUS_OPTIONS)[number];
type DocumentationPageType = (typeof DOCUMENTATION_PAGE_TYPES)[number];

function normalizeDocumentationPageType(value: string | undefined): DocumentationPageType {
  return DOCUMENTATION_PAGE_TYPES.includes(value as DocumentationPageType) ? (value as DocumentationPageType) : DOCUMENTATION_PAGE_TYPES[0];
}

function parseInteger(rawValue: string, minimum: number): { value: number | null; error: string | null } {
  const trimmed = rawValue.trim();

  if (trimmed === "") {
    return { value: null, error: null };
  }

  if (!/^\d+$/.test(trimmed)) {
    return { value: null, error: "Ingresa un numero entero positivo." };
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < minimum) {
    return {
      value: null,
      error: minimum === 0 ? "El valor minimo permitido es 0." : "El valor minimo permitido es 1.",
    };
  }

  return { value: parsed, error: null };
}

function toChecklistFormItems(items: ProjectDocumentation["checklist"]) {
  return items.map((item) => ({ id: item.id, text: item.text, required: item.required, completed: item.completed }));
}

function hasChecklistChanged(formItems: ChecklistFormItem[], sourceItems: ProjectDocumentation["checklist"]) {
  if (formItems.length !== sourceItems.length) {
    return true;
  }

  return formItems.some((formItem, index) => {
    const sourceItem = sourceItems[index];

    return (
      formItem.id !== sourceItem.id ||
      formItem.text !== sourceItem.text ||
      formItem.required !== sourceItem.required ||
      formItem.completed !== sourceItem.completed
    );
  });
}

const surfaceMetadata: Record<
  SurfaceKey,
  {
    title: string;
    contractFile: string;
    readiness: string;
    notes: string;
  }
> = {
  documentation: {
    title: "Documentacion",
    contractFile: "ai/contracts/inflight-project-documentation-v1.schema.json",
    readiness: "Endpoint activo con persistencia real.",
    notes: "Documento base vinculado por proyecto, editable en etapas futuras del OS.",
  },
  roadmap: {
    title: "Roadmap",
    contractFile: "ai/contracts/inflight-project-roadmap-v1.schema.json",
    readiness: "Endpoint activo con persistencia real.",
    notes: "Plan base por proyecto con hitos guardados y versionados para el circuito operativo.",
  },
};

function renderRoadmapItemDeliveryRisk(item: ProjectRoadmap["items"][number]) {
  return item.deliveryRisk ? `Riesgo: ${item.deliveryRisk}` : "Sin riesgo declarado";
}

export function ProjectSurfacePlaceholderPage({ projectId, surface }: { projectId: string; surface: SurfaceKey }) {
  const router = useRouter();
  const projectQuery = useProject(projectId, true);
  const project = projectQuery.data;
  const meta = surfaceMetadata[surface];

  const documentationQuery = useProjectDocumentation(projectId, surface === "documentation");
  const roadmapQuery = useProjectRoadmap(projectId, surface === "roadmap");
  const updateDocumentationMutation = useUpdateProjectDocumentation(projectId);
  const updateRoadmapMutation = useUpdateProjectRoadmap(projectId);

  const surfaceQuery = surface === "documentation" ? documentationQuery : roadmapQuery;

  const documentation = surface === "documentation" ? documentationQuery.data : undefined;
  const roadmap = surface === "roadmap" ? roadmapQuery.data : undefined;

  const [documentationTitle, setDocumentationTitle] = useState("");
  const [documentationSlug, setDocumentationSlug] = useState("");
  const [documentationSummary, setDocumentationSummary] = useState("");
  const [documentationBodyMarkdown, setDocumentationBodyMarkdown] = useState("");
  const [documentationParentPageId, setDocumentationParentPageId] = useState("");
  const [documentationPageType, setDocumentationPageType] =
    useState<DocumentationPageType>(DOCUMENTATION_PAGE_TYPES[0]);
  const [documentationStatus, setDocumentationStatus] =
    useState<DocumentationStatus>(DOCUMENTATION_STATUS_OPTIONS[0]);
  const [documentationSortOrder, setDocumentationSortOrder] = useState("");
  const [documentationChecklist, setDocumentationChecklist] = useState<ChecklistFormItem[]>([]);
  const [documentationSortOrderError, setDocumentationSortOrderError] = useState<string | null>(null);
  const [documentationFeedback, setDocumentationFeedback] = useState<FeedbackState | null>(null);

  const [roadmapTitle, setRoadmapTitle] = useState("");
  const [roadmapStatus, setRoadmapStatus] = useState<RoadmapStatus>(ROADMAP_STATUS_OPTIONS[0]);
  const [roadmapHorizonMonths, setRoadmapHorizonMonths] = useState("");
  const [roadmapNotes, setRoadmapNotes] = useState("");
  const [roadmapHorizonMonthsError, setRoadmapHorizonMonthsError] = useState<string | null>(null);
  const [roadmapFeedback, setRoadmapFeedback] = useState<FeedbackState | null>(null);

  // Keep local editable state synchronized when the loaded documentation surface updates.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!documentation) {
      return;
    }

    setDocumentationTitle(documentation.title);
    setDocumentationSlug(documentation.slug);
    setDocumentationSummary(documentation.summary ?? "");
    setDocumentationBodyMarkdown(documentation.bodyMarkdown ?? "");
    setDocumentationParentPageId(documentation.parentPageId ?? "");
    setDocumentationPageType(normalizeDocumentationPageType(documentation.pageType));
    setDocumentationStatus(documentation.status);
    setDocumentationSortOrder(String(documentation.sortOrder));
    setDocumentationChecklist(toChecklistFormItems(documentation.checklist));
    setDocumentationSortOrderError(null);
    setDocumentationFeedback(null);
  }, [documentation]);

  // Keep local editable state synchronized when the loaded roadmap surface updates.
  useEffect(() => {
    if (!roadmap) {
      return;
    }

    setRoadmapTitle(roadmap.title);
    setRoadmapStatus(roadmap.status);
    setRoadmapHorizonMonths(roadmap.horizonMonths ? String(roadmap.horizonMonths) : "");
    setRoadmapNotes(roadmap.notes ?? "");
    setRoadmapHorizonMonthsError(null);
    setRoadmapFeedback(null);
  }, [roadmap]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function updateDocumentationChecklistItem(index: number, nextItem: ChecklistFormItem) {
    setDocumentationChecklist((current) => current.map((item, currentIndex) => (currentIndex === index ? nextItem : item)));
  }

  function addDocumentationChecklistItem() {
    setDocumentationFeedback(null);
    setDocumentationChecklist((current) => [...current, { id: `item-${Date.now()}`, text: "", required: false, completed: false }]);
  }

  function removeDocumentationChecklistItem(index: number) {
    setDocumentationFeedback(null);
    setDocumentationChecklist((current) => current.filter((_, currentIndex) => currentIndex !== index));
  }

  function buildDocumentationPayload() {
    if (!documentation) {
      return null;
    }

    const payload: ProjectDocumentationUpdatePayload = {};

    if (documentationTitle.trim() !== documentation.title) {
      payload.title = documentationTitle.trim();
    }
    if (documentationSlug.trim() !== documentation.slug) {
      payload.slug = documentationSlug.trim();
    }
    if (documentationSummary !== (documentation.summary ?? "")) {
      payload.summary = documentationSummary;
    }
    if (documentationBodyMarkdown !== (documentation.bodyMarkdown ?? "")) {
      payload.bodyMarkdown = documentationBodyMarkdown;
    }
    if (documentationParentPageId.trim() !== (documentation.parentPageId ?? "")) {
      payload.parentPageId = documentationParentPageId.trim();
    }
    if (documentationPageType !== documentation.pageType) {
      payload.pageType = documentationPageType;
    }
    if (documentationStatus !== documentation.status) {
      payload.status = documentationStatus;
    }

    const parsedSortOrder = parseInteger(documentationSortOrder, 0);
    if (parsedSortOrder.error) {
      setDocumentationSortOrderError(parsedSortOrder.error);
      return null;
    }
    setDocumentationSortOrderError(null);

    if (parsedSortOrder.value !== null && parsedSortOrder.value !== documentation.sortOrder) {
      payload.sortOrder = parsedSortOrder.value;
    }

    if (hasChecklistChanged(documentationChecklist, documentation.checklist)) {
      payload.checklist = documentationChecklist;
    }

    if (Object.keys(payload).length === 0) {
      return null;
    }

    return payload;
  }

  function buildRoadmapPayload() {
    if (!roadmap) {
      return null;
    }

    const payload: ProjectRoadmapUpdatePayload = {};

    if (roadmapTitle.trim() !== roadmap.title) {
      payload.title = roadmapTitle.trim();
    }
    if (roadmapStatus !== roadmap.status) {
      payload.status = roadmapStatus;
    }

    const parsedHorizonMonths = parseInteger(roadmapHorizonMonths, 1);
    if (parsedHorizonMonths.error) {
      setRoadmapHorizonMonthsError(parsedHorizonMonths.error);
      return null;
    }
    setRoadmapHorizonMonthsError(null);

    if (
      parsedHorizonMonths.value !== null &&
      parsedHorizonMonths.value !== (roadmap.horizonMonths ?? null)
    ) {
      payload.horizonMonths = parsedHorizonMonths.value;
    }

    if (roadmapNotes !== (roadmap.notes ?? "")) {
      payload.notes = roadmapNotes;
    }

    if (Object.keys(payload).length === 0) {
      return null;
    }

    return payload;
  }

  const isSaving =
    surface === "documentation" ? updateDocumentationMutation.isPending : updateRoadmapMutation.isPending;

  function handleSave() {
    if (surface === "documentation") {
      const payload = buildDocumentationPayload();

      if (!payload) {
        if (!documentationSortOrderError) {
          setDocumentationFeedback({
            tone: "warning",
            title: "Sin cambios",
            description: "No se detectaron cambios para guardar.",
          });
        }
        return;
      }

      updateDocumentationMutation.mutate(payload, {
        onError: (error) => {
          setDocumentationFeedback({
            tone: "danger",
            title: getReasonCodeCopy(error, "No pudimos guardar la documentacion."),
            description: "Verifica los valores y vuelve a intentar.",
          });
        },
        onSuccess: () => {
          setDocumentationFeedback({
            tone: "success",
            title: "Documentacion actualizada",
            description: "Cambios guardados, version y auditoria actualizados.",
          });
        },
      });

      return;
    }

    const payload = buildRoadmapPayload();

    if (!payload) {
      if (!roadmapHorizonMonthsError) {
        setRoadmapFeedback({
          tone: "warning",
          title: "Sin cambios",
          description: "No se detectaron cambios para guardar.",
        });
      }
      return;
    }

    updateRoadmapMutation.mutate(payload, {
      onError: (error) => {
        setRoadmapFeedback({
          tone: "danger",
          title: getReasonCodeCopy(error, "No pudimos guardar el roadmap."),
          description: "Verifica los valores y vuelve a intentar.",
        });
      },
      onSuccess: () => {
        setRoadmapFeedback({
          tone: "success",
          title: "Roadmap actualizado",
          description: "Cambios guardados, version y auditoria actualizados.",
        });
      },
    });
  }

  const roadmapItems = surface === "roadmap" ? roadmap?.items ?? [] : [];
  const completedChecklistItems =
    surface === "documentation" ? documentation?.checklist.filter((item) => item.completed).length ?? 0 : 0;
  const totalChecklistItems = surface === "documentation" ? documentation?.checklist.length ?? 0 : 0;

  const activeFeedback = surface === "documentation" ? documentationFeedback : roadmapFeedback;
  const activeError = surface === "documentation" ? documentationQuery.error : roadmapQuery.error;
  const hasValidationError =
    surface === "documentation" ? Boolean(documentationSortOrderError) : Boolean(roadmapHorizonMonthsError);

  if (projectQuery.isPending) {
    return <DataPageState description="Cargando detalle real del proyecto para contexto de superficie." kind="loading" title={meta.title} />;
  }

  if (projectQuery.error && "statusCode" in projectQuery.error && projectQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="Tus capacidades actuales no incluyen lectura de este proyecto." />;
  }

  if (projectQuery.isError || !project) {
    return <DataPageState description={getReasonCodeCopy(projectQuery.error, "No pudimos cargar el contexto real del proyecto.")} kind="error" onRetry={() => void projectQuery.refetch()} title={meta.title} />;
  }

  if (surfaceQuery.isPending) {
    return <DataPageState description="Cargando contenido operativo del proyecto." kind="loading" title={meta.title} />;
  }

  if (surfaceQuery.error && "statusCode" in surfaceQuery.error && surfaceQuery.error.statusCode === 403) {
    return <PermissionDeniedState description="No tienes permisos para leer este recurso de superficie." />;
  }

  if (surfaceQuery.isError || (!documentation && !roadmap)) {
    return <DataPageState description={getReasonCodeCopy(surfaceQuery.error, "No pudimos cargar contenido persistente de esta superficie.")} kind="error" onRetry={() => void surfaceQuery.refetch()} title={meta.title} />;
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <Card>
        <CardHeader
          action={
            <Button onClick={() => router.push(`/projects/${project.id}`)} variant="secondary">
              Volver al proyecto
            </Button>
          }
          description={`Superficie de ${meta.title.toLowerCase()} dentro del Project OS.`}
          title={`${meta.title} · ${project.key} · ${project.name}`}
        />
        <CardBody>
          <div style={{ display: "grid", gap: "10px" }}>
            <p>
              Cliente: <strong>{project.clientId}</strong>
            </p>
            <p>
              Estado de proyecto: <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
            </p>
            <p>
              Version de superficie: <strong>{surface === "documentation" ? documentation?.version : roadmap?.version}</strong>
            </p>
            {surface === "documentation" ? (
              <p>
                Estado del documento: <Badge tone={getStatusTone(documentation?.status ?? "DRAFT")}>{documentation?.status}</Badge>
              </p>
            ) : null}
            {surface === "roadmap" ? (
              <p>
                Estado del roadmap: <Badge tone={getStatusTone(roadmap?.status ?? "DRAFT")}>{roadmap?.status}</Badge>
              </p>
            ) : null}
          </div>

          <InlineFeedback compact description={meta.readiness} title="Estado de superficie" tone="success" />

          <div style={{ marginTop: "12px" }}>
            <List>
              <ListRow>
                <ListItemContent>
                  <ListItemTitle>Contrato esperado</ListItemTitle>
                  <ListItemDescription>{meta.contractFile}</ListItemDescription>
                </ListItemContent>
              </ListRow>
              <ListRow>
                <ListItemContent>
                  <ListItemTitle>Notas</ListItemTitle>
                  <ListItemDescription>{meta.notes}</ListItemDescription>
                </ListItemContent>
              </ListRow>
              <ListRow>
                <ListItemContent>
                  <ListItemTitle>Version</ListItemTitle>
                  <ListItemDescription>v{surface === "documentation" ? documentation?.version : roadmap?.version}</ListItemDescription>
                </ListItemContent>
              </ListRow>
            </List>
          </div>
        </CardBody>
      </Card>

      {surface === "documentation" ? (
        <Card>
          <CardHeader
            action={
              <Button loading={isSaving} onClick={handleSave} variant="primary">
                {updateDocumentationMutation.isPending ? "Guardando..." : "Guardar documentacion"}
              </Button>
            }
            title="Documentacion"
          />
          <CardBody>
            {hasValidationError ? null : activeFeedback ? <InlineFeedback compact description={activeFeedback.description} title={activeFeedback.title} tone={activeFeedback.tone} /> : null}
            {activeFeedback ? null : null}
            {documentationSortOrderError ? <InlineFeedback compact description={documentationSortOrderError} title="Validacion" tone="warning" /> : null}
            <div style={{ display: "grid", gap: "12px" }}>
              <div style={{ display: "grid", gap: "10px", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                <FormField label="Titulo" required>
                  <TextInput
                    onChange={(event) => {
                      setDocumentationFeedback(null);
                      setDocumentationTitle(event.target.value);
                    }}
                    value={documentationTitle}
                  />
                </FormField>
                <FormField label="Slug" required>
                  <TextInput
                    onChange={(event) => {
                      setDocumentationFeedback(null);
                      setDocumentationSlug(event.target.value);
                    }}
                    value={documentationSlug}
                  />
                </FormField>
                <FormField label="Pagina padre">
                  <TextInput
                    onChange={(event) => {
                      setDocumentationFeedback(null);
                      setDocumentationParentPageId(event.target.value);
                    }}
                    value={documentationParentPageId}
                  />
                </FormField>
                <FormField label="Orden" description="Posicion en listado (entero >= 0).">
                  <TextInput
                    inputMode="numeric"
                    onChange={(event) => {
                      setDocumentationFeedback(null);
                      setDocumentationSortOrder(event.target.value);
                    }}
                    type="number"
                    value={documentationSortOrder}
                  />
                </FormField>
              </div>

              <div style={{ display: "grid", gap: "10px", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                <FormField label="Estado" required>
                  <SelectField
                    onChange={(event) => {
                      setDocumentationFeedback(null);
                      setDocumentationStatus(
                        event.target.value as DocumentationStatus,
                      );
                    }}
                    value={documentationStatus}
                  >
                    {DOCUMENTATION_STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
                <FormField label="Tipo de pagina">
                  <SelectField
                    onChange={(event) => {
                      setDocumentationFeedback(null);
                      setDocumentationPageType(
                        event.target.value as DocumentationPageType,
                      );
                    }}
                    value={documentationPageType}
                  >
                    {DOCUMENTATION_PAGE_TYPES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
              </div>

              <FormField label="Resumen">
                <TextareaField
                  onChange={(event) => {
                    setDocumentationFeedback(null);
                    setDocumentationSummary(event.target.value);
                  }}
                  rows={4}
                  value={documentationSummary}
                />
              </FormField>

              <FormField label="Contenido markdown">
                <TextareaField
                  onChange={(event) => {
                    setDocumentationFeedback(null);
                    setDocumentationBodyMarkdown(event.target.value);
                  }}
                  rows={6}
                  value={documentationBodyMarkdown}
                />
              </FormField>
            </div>

            <div style={{ display: "grid", gap: "10px", marginTop: "12px" }}>
              <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between" }}>
                <strong>Checklist</strong>
                <Button onClick={addDocumentationChecklistItem} size="sm" type="button" variant="secondary">
                  Agregar item
                </Button>
              </div>
              <p style={{ margin: 0 }}>
                {completedChecklistItems}/{totalChecklistItems} completado(s)
              </p>
              {documentationChecklist.length === 0 ? (
                <p>No hay checklist persistido para esta documentacion.</p>
              ) : (
                <List>
                  {documentationChecklist.map((item, index) => (
                    <ListRow key={`${item.id}-${index}`}>
                      <ListItemContent>
                        <TextInput
                          onChange={(event) => {
                            updateDocumentationChecklistItem(index, {
                              ...item,
                              text: event.target.value,
                            });
                            setDocumentationFeedback(null);
                          }}
                          value={item.text}
                        />
                        <div style={{ display: "flex", gap: "16px", marginTop: "8px" }}>
                          <label>
                            <SelectionControl
                              checked={item.required}
                              onChange={(checked) => {
                                updateDocumentationChecklistItem(index, {
                                  ...item,
                                  required: checked,
                                });
                                setDocumentationFeedback(null);
                              }}
                            />
                            Requerido
                          </label>
                          <label>
                            <SelectionControl
                              checked={item.completed}
                              onChange={(checked) => {
                                updateDocumentationChecklistItem(index, {
                                  ...item,
                                  completed: checked,
                                });
                                setDocumentationFeedback(null);
                              }}
                            />
                            Completo
                          </label>
                        </div>
                      </ListItemContent>
                      <ListItemMeta>
                        <Button
                          onClick={() => {
                            removeDocumentationChecklistItem(index);
                          }}
                          size="sm"
                          variant="ghost"
                        >
                          Quitar
                        </Button>
                      </ListItemMeta>
                    </ListRow>
                  ))}
                </List>
              )}
            </div>
          </CardBody>
        </Card>
      ) : null}

      {surface === "roadmap" ? (
        <Card>
          <CardHeader
            action={
              <Button loading={isSaving} onClick={handleSave} variant="primary">
                {updateRoadmapMutation.isPending ? "Guardando..." : "Guardar roadmap"}
              </Button>
            }
            title="Roadmap"
          />
          <CardBody>
            {hasValidationError ? null : activeFeedback ? <InlineFeedback compact description={activeFeedback.description} title={activeFeedback.title} tone={activeFeedback.tone} /> : null}
            {roadmapHorizonMonthsError ? <InlineFeedback compact description={roadmapHorizonMonthsError} title="Validacion" tone="warning" /> : null}

            <div style={{ display: "grid", gap: "12px" }}>
              <div style={{ display: "grid", gap: "10px", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                <FormField label="Titulo" required>
                  <TextInput
                    onChange={(event) => {
                      setRoadmapFeedback(null);
                      setRoadmapTitle(event.target.value);
                    }}
                    value={roadmapTitle}
                  />
                </FormField>
                <FormField label="Estado" required>
                  <SelectField
                    onChange={(event) => {
                      setRoadmapFeedback(null);
                      setRoadmapStatus(event.target.value as RoadmapStatus);
                    }}
                    value={roadmapStatus}
                  >
                    {ROADMAP_STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
                <FormField label="Horizonte" description="Meses horizonte del plan operativo.">
                  <TextInput
                    inputMode="numeric"
                    onChange={(event) => {
                      setRoadmapFeedback(null);
                      setRoadmapHorizonMonths(event.target.value);
                    }}
                    type="number"
                    value={roadmapHorizonMonths}
                  />
                </FormField>
              </div>

              <FormField label="Notas">
                <TextareaField
                  onChange={(event) => {
                    setRoadmapFeedback(null);
                    setRoadmapNotes(event.target.value);
                  }}
                  rows={6}
                  value={roadmapNotes}
                />
              </FormField>
            </div>

            <div style={{ marginTop: "12px" }}>
              <h4 style={{ marginBottom: "10px" }}>Hitos persistidos</h4>
              <List>
                {roadmapItems.length === 0 ? (
                  <ListRow>
                    <ListItemContent>
                      <ListItemTitle>Sin hitos activos</ListItemTitle>
                      <ListItemDescription>La agenda base se mantendra disponible para edicion futura.</ListItemDescription>
                    </ListItemContent>
                  </ListRow>
                ) : (
                  roadmapItems.map((item) => (
                    <ListRow key={item.id}>
                      <ListItemContent>
                        <ListItemTitle>{item.title}</ListItemTitle>
                        <ListItemDescription>{`${item.startDate} → ${item.endDate}`}</ListItemDescription>
                        <ListItemDescription>{renderRoadmapItemDeliveryRisk(item)}</ListItemDescription>
                        <ListItemMeta>
                          <Badge tone={getStatusTone(item.status)}>{item.status}</Badge>
                        </ListItemMeta>
                      </ListItemContent>
                    </ListRow>
                  ))
                )}
              </List>
            </div>
          </CardBody>
        </Card>
      ) : null}

      {activeError && "statusCode" in activeError ? (
        <InlineFeedback
          compact
          description={getReasonCodeCopy(activeError, "No pudimos completar la accion." )}
          title="No se pudo guardar"
          tone="danger"
        />
      ) : null}
    </div>
  );
}
