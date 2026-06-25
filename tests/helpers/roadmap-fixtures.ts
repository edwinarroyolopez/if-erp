export const ROADMAP_PROJECT_ID = "project-1";
export const ROADMAP_SNAPSHOT = {
  id: "snapshot-roadmap-1",
  organizationId: "org-1",
  projectId: ROADMAP_PROJECT_ID,
  snapshotKey: "ctx-roadmap-approved-v1",
  title: "Contexto aprobado - Roadmap",
  sourcePageIds: ["doc-page-approved-1"],
  sourcePageVersions: { "doc-page-approved-1": 3 },
  approvedDocumentationHash:
    "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789",
  contentSummary:
    "Contexto aprobado para construir un roadmap versionado desde snapshot real.",
  facts: ["El producto debe importar roadmap desde JSON externo."],
  assumptions: ["El equipo validara versiones antes de activar."],
  decisions: ["No se invocan proveedores IA desde InflightOS."],
  risks: ["Dependencias cruzadas pueden bloquear hitos."],
  openQuestions: ["Que candidatos entran al backlog en Loop 7?"],
  constraints: ["No crear backlog real durante Loop 6."],
  createdBy: "user-1",
  createdAt: "2026-06-25T10:00:00.000Z",
};

export function buildRoadmapImport(milestoneCount: number) {
  const horizons = Array.from(
    { length: Math.max(1, Math.ceil(milestoneCount / 4)) },
    (_, index) => ({
      key: `horizon-${index + 1}`,
      title: `Horizonte ${index + 1}`,
      startDate: monthDate(index * 4 + 1),
      endDate: monthDate((index + 1) * 4),
    }),
  );
  const milestones = Array.from({ length: milestoneCount }, (_, index) => {
    const order = index + 1;
    return {
      key: `milestone-${order}`,
      horizonKey: horizons[Math.floor(index / 4)]?.key ?? horizons[0].key,
      title: `Milestone ${order}`,
      objective: `Objetivo verificable ${order}`,
      targetDate: monthDate(order),
      status: order === 1 ? "ACTIVE" : "PLANNED",
      order,
      dependencies: order > 1 ? [`milestone-${order - 1}`] : [],
      sourceReferences: [{ pageId: "doc-page-approved-1", factIndex: 0 }],
    };
  });
  const epics = milestones.map((milestone, index) => ({
    key: `epic-${index + 1}`,
    milestoneKey: milestone.key,
    title: `Epic ${index + 1}`,
    objective: `Resultado operativo ${index + 1}`,
    expectedOutcome: `Outcome medible ${index + 1}`,
    priority: index + 1,
    status: index === 0 ? "ACTIVE" : "PLANNED",
    order: index + 1,
    estimate: { unit: "POINTS", value: 8 },
    dependencies: index > 0 ? [`epic-${index}`] : [],
    sourceReferences: [{ pageId: "doc-page-approved-1", decisionIndex: 0 }],
  }));

  return {
    schemaVersion: "inflight.project.roadmap.v1",
    generationStatus: "READY",
    promptMetadata: {
      promptPurpose: "PROJECT_ROADMAP_GENERATION",
      promptTemplateVersion: "project-roadmap-generation-v1",
      contractVersion: "inflight.project.roadmap.v1",
      promptChecksum: "roadmap-fixture-checksum",
      generatedAt: "2026-06-25T10:05:00.000Z",
    },
    snapshotReference: {
      snapshotId: ROADMAP_SNAPSHOT.id,
      snapshotKey: ROADMAP_SNAPSHOT.snapshotKey,
      snapshotHash: ROADMAP_SNAPSHOT.approvedDocumentationHash,
    },
    roadmap: {
      title: `Roadmap Atlas ${milestoneCount}`,
      versionLabel: "v1",
      startDate: "2026-07-01",
      endDate: monthDate(Math.max(1, milestoneCount)),
      planningAssumptions: [{ key: "capacity", value: "Equipo estable" }],
      constraints: [{ key: "loop", value: "No backlog real en Loop 6" }],
    },
    horizons,
    milestones,
    epics,
    backlogCandidates: epics.map((epic, index) => ({
      key: `backlog-candidate-${index + 1}`,
      epicKey: epic.key,
      title: `Candidato backlog ${index + 1}`,
      rationale: "Candidato derivado, no backlog productivo.",
      estimate: { unit: "T_SHIRT", value: index % 2 === 0 ? "M" : "S" },
    })),
  };
}

export function buildInvalidRoadmapImport() {
  return {
    ...buildRoadmapImport(1),
    schemaVersion: "inflight.project.roadmap.invalid",
  };
}

function monthDate(month: number) {
  const normalizedMonth = Math.max(1, month);
  const year = 2026 + Math.floor((normalizedMonth - 1) / 12);
  const calendarMonth = ((normalizedMonth - 1) % 12) + 1;
  return `${year}-${String(calendarMonth).padStart(2, "0")}-28`;
}
