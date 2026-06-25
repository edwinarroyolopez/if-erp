import { z } from "zod";

export const apiErrorPayloadSchema = z.object({
  statusCode: z.number(),
  reasonCode: z.string(),
  message: z.string(),
  requestId: z.string().optional(),
  metadata: z.unknown().optional(),
});

export const publicUserSchema = z.object({
  id: z.string().min(1),
  email: z.string().min(1),
  displayName: z.string().min(1),
  status: z.string().min(1),
  sessionVersion: z.number(),
  authorizationVersion: z.number(),
});

export const authSessionSchema = z.object({
  sessionId: z.string().min(1),
  sessionKind: z.string().min(1),
  activeOrganizationId: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  readOnly: z.boolean(),
});

export const authMeResponseSchema = z.object({
  user: publicUserSchema,
  session: authSessionSchema,
});

export const authWebSessionResponseSchema = z.object({
  user: publicUserSchema,
  accessToken: z.string().min(1),
  sessionId: z.string().min(1),
});

export const authCapabilitiesResponseSchema = z.object({
  activeOrganizationId: z.string().nullable(),
  readOnly: z.boolean(),
  moduleCapabilities: z.array(z.string()),
});

export const organizationSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
});

export const organizationListResponseSchema = z.object({
  items: z.array(organizationSchema),
});

export const organizationBootstrapResponseSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  accessToken: z.string().min(1),
});

export const organizationActivateResponseSchema = z.object({
  accessToken: z.string().min(1),
  activeOrganization: organizationSchema,
});

export const sessionListItemSchema = z.object({
  id: z.string().min(1),
  sessionKind: z.string().min(1),
  activeOrganizationId: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  readOnly: z.boolean(),
  expiresAt: z.string().min(1),
  userAgent: z.string().optional(),
  createdAt: z.string().min(1),
});

export const sessionListResponseSchema = z.object({
  items: z.array(sessionListItemSchema),
});

export const clientSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
});

export const clientListResponseSchema = z.object({
  items: z.array(clientSchema),
});

export const projectKindSchema = z.enum(["CLIENT", "INTERNAL"]);
export const projectLifecycleSchema = z.enum([
  "DRAFT",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
  "ARCHIVED",
]);
export const projectHealthSchema = z.enum(["ON_TRACK", "AT_RISK", "BLOCKED"]);
export const projectReadinessLevelSchema = z.enum([
  "EMPTY",
  "DOCUMENTING",
  "DOCUMENTED",
  "ROADMAP_READY",
  "BACKLOG_READY",
  "READY_TO_START",
]);

export const projectSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1).optional(),
    projectKind: projectKindSchema,
    key: z.string().min(1),
    name: z.string().min(1),
    description: z.string().optional(),
    objective: z.string().optional(),
    ownerUserId: z.string().optional(),
    clientId: z.string().min(1).optional(),
    opportunityId: z.string().min(1).optional(),
    status: projectLifecycleSchema,
    health: projectHealthSchema,
    healthReason: z.string().optional(),
    healthUpdatedAt: z.string().optional(),
    healthUpdatedBy: z.string().optional(),
    startDate: z.string().optional(),
    targetDate: z.string().optional(),
    accessRoleIds: z.array(z.string().min(1)).optional(),
    accessPolicyVersion: z.number().optional(),
    createdBy: z.string().min(1).optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .strict();

export const projectListResponseSchema = z.object({
  items: z.array(projectSchema),
});

export const projectDetailSchema = projectSchema.extend({
  accessRoleIds: z.array(z.string().min(1)),
  accessPolicyVersion: z.number(),
});

export const projectReadinessSchema = z
  .object({
    status: projectReadinessLevelSchema,
    level: projectReadinessLevelSchema,
    nextLevel: projectReadinessLevelSchema.nullable(),
    progress: z.number().min(0).max(100),
    blockingReasons: z.array(
      z
        .object({
          code: z.string().min(1),
          message: z.string().min(1),
        })
        .strict(),
    ),
    completedSignals: z.array(
      z
        .object({
          code: z.string().min(1),
          message: z.string().min(1),
        })
        .strict(),
    ),
    nextRecommendedAction: z
      .object({
        code: z.string().min(1),
        message: z.string().min(1),
      })
      .strict()
      .nullable(),
  })
  .strict();

export const projectDocumentationChecklistItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  required: z.boolean(),
  completed: z.boolean(),
});

export const documentationStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "APPROVED",
  "SUPERSEDED",
]);

export const documentPageStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "APPROVED",
  "SUPERSEDED",
  "ARCHIVED",
]);

export const documentPageTypeSchema = z.enum([
  "OVERVIEW",
  "OBJECTIVES",
  "SCOPE",
  "TECHNOLOGIES",
  "REQUIREMENTS",
  "ARCHITECTURE",
  "TEAM",
  "DEPENDENCIES",
  "DELIVERABLES",
  "DELIVERY",
  "RISKS",
  "DECISIONS",
  "CUSTOM",
  "NOTES",
]);

export const projectDocumentPageSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    parentPageId: z.string().optional(),
    title: z.string().min(1),
    slug: z.string().min(1),
    summary: z.string().optional(),
    bodyMarkdown: z.string().optional(),
    pageType: documentPageTypeSchema,
    status: documentPageStatusSchema,
    source: z.enum(["MANUAL", "AI_IMPORT"]),
    sortOrder: z.number().int().min(0),
    version: z.number().int().min(1),
    checklist: z.array(projectDocumentationChecklistItemSchema),
    facts: z.array(z.string()),
    assumptions: z.array(z.string()),
    decisions: z.array(z.string()),
    risks: z.array(z.string()),
    openQuestions: z.array(z.string()),
    sourceImportId: z.string().optional(),
    createdBy: z.string().min(1),
    updatedBy: z.string().min(1),
    createdAt: z.string().min(1),
    updatedAt: z.string().min(1),
  })
  .strict();

export const projectDocumentPageListResponseSchema = z.object({
  items: z.array(projectDocumentPageSchema),
});

export const projectDocumentationPromptResponseSchema = z
  .object({
    prompt: z.string().min(1),
    promptTemplateVersion: z.string().min(1),
    contractVersion: z.string().min(1),
    projectContext: z
      .object({
        name: z.string().min(1),
        key: z.string().min(1),
        description: z.string().optional(),
        objective: z.string().optional(),
        projectKind: projectKindSchema,
        startDate: z.string().optional(),
        targetDate: z.string().optional(),
      })
      .strict(),
    instructions: z.array(z.string().min(1)),
    expectedSchemaVersion: z.string().min(1),
  })
  .strict();

export const projectDocumentImportIssueSchema = z
  .object({
    path: z.string().min(1),
    message: z.string().min(1),
  })
  .strict();

export const projectDocumentImportPagePlanSchema = z
  .object({
    clientReference: z.string().min(1),
    title: z.string().min(1),
    slug: z.string().min(1),
    pageType: documentPageTypeSchema,
    sortOrder: z.number().int().min(0),
    checklistCount: z.number().int().min(0),
    factsCount: z.number().int().min(0),
    assumptionsCount: z.number().int().min(0),
    decisionsCount: z.number().int().min(0),
    risksCount: z.number().int().min(0),
    openQuestionsCount: z.number().int().min(0),
    sourceReferenceCount: z.number().int().min(0),
    summary: z.string().min(1),
  })
  .strict();

export const projectDocumentImportPreviewResponseSchema = z
  .object({
    valid: z.literal(true),
    previewToken: z.string().min(1),
    contractVersion: z.string().min(1),
    promptTemplateVersion: z.string().min(1),
    warnings: z.array(projectDocumentImportIssueSchema),
    errors: z.array(projectDocumentImportIssueSchema),
    summary: z
      .object({
        pagesToCreate: z.number().int().min(0),
        checklistItems: z.number().int().min(0),
        facts: z.number().int().min(0),
        assumptions: z.number().int().min(0),
        decisions: z.number().int().min(0),
        risks: z.number().int().min(0),
        openQuestions: z.number().int().min(0),
      })
      .strict(),
    pagesToCreate: z.array(projectDocumentImportPagePlanSchema),
  })
  .strict();

export const projectDocumentImportCommitResponseSchema = z
  .object({
    committed: z.literal(true),
    sourceImportId: z.string().min(1),
    summary: z
      .object({
        pagesCreated: z.number().int().min(0),
        draftPagesCreated: z.number().int().min(0),
      })
      .strict(),
    pages: z.array(projectDocumentPageSchema),
  })
  .strict();

export const projectContextSnapshotSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    snapshotKey: z.string().min(1),
    title: z.string().min(1),
    sourcePageIds: z.array(z.string().min(1)),
    sourcePageVersions: z.record(z.string(), z.number().int().min(1)),
    approvedDocumentationHash: z.string().min(1),
    contentSummary: z.string(),
    facts: z.array(z.string()),
    assumptions: z.array(z.string()),
    decisions: z.array(z.string()),
    risks: z.array(z.string()),
    openQuestions: z.array(z.string()),
    constraints: z.array(z.string()),
    createdBy: z.string().min(1),
    createdAt: z.string().min(1),
  })
  .strict();

export const projectContextSnapshotListResponseSchema = z.object({
  items: z.array(projectContextSnapshotSchema),
});

export const projectDocumentPageCreatePayloadSchema = projectDocumentPageSchema
  .omit({
    id: true,
    organizationId: true,
    projectId: true,
    source: true,
    version: true,
    createdBy: true,
    updatedBy: true,
    createdAt: true,
    updatedAt: true,
  })
  .partial({
    parentPageId: true,
    slug: true,
    summary: true,
    bodyMarkdown: true,
    pageType: true,
    status: true,
    sortOrder: true,
    checklist: true,
    facts: true,
    assumptions: true,
    decisions: true,
    risks: true,
    openQuestions: true,
    sourceImportId: true,
  })
  .required({ title: true });

export const projectDocumentPageUpdatePayloadSchema =
  projectDocumentPageCreatePayloadSchema
    .omit({ status: true })
    .partial()
    .extend({ expectedVersion: z.number().int().min(1) });

export const projectDocumentationSchema = z.object({
  id: z.string().min(1).optional(),
  projectId: z.string().min(1),
  parentPageId: z.string().optional(),
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().optional(),
  bodyMarkdown: z.string().optional(),
  pageType: z.string().optional(),
  status: documentationStatusSchema,
  version: z.number().int().min(1),
  sortOrder: z.number().int().min(0).optional(),
  checklist: z.array(projectDocumentationChecklistItemSchema),
  createdBy: z.string().min(1),
  updatedBy: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const projectDocumentationUpdatePayloadSchema =
  projectDocumentationSchema
    .omit({
      id: true,
      projectId: true,
      createdBy: true,
      updatedBy: true,
      createdAt: true,
      updatedAt: true,
    })
    .partial();

export const projectRoadmapItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  status: z.enum(["PLANNED", "ACTIVE", "DONE", "BLOCKED", "CANCELLED"]),
  owners: z.array(z.string().min(1)).optional(),
  dependencies: z.array(z.string().min(1)).optional(),
  deliveryRisk: z.string().optional(),
});

export const projectRoadmapSchema = z.object({
  id: z.string().min(1).optional(),
  projectId: z.string().min(1),
  title: z.string().min(1),
  status: z.enum(["DRAFT", "PLANNING", "ACTIVE", "REVIEW", "ARCHIVED"]),
  version: z.number().int().min(1),
  horizonMonths: z.number().int().min(1).optional(),
  notes: z.string().optional(),
  items: z.array(projectRoadmapItemSchema),
  createdBy: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const projectRoadmapUpdatePayloadSchema = projectRoadmapSchema
  .omit({
    id: true,
    projectId: true,
    createdBy: true,
    createdAt: true,
    updatedAt: true,
  })
  .partial();

export const projectRoadmapVersionSchema = z
  .object({
    id: z.string().min(1),
    roadmapId: z.string().min(1),
    projectId: z.string().min(1),
    snapshotId: z.string().min(1),
    snapshotKey: z.string().min(1),
    snapshotHash: z.string().min(1),
    title: z.string().min(1),
    versionLabel: z.string().min(1),
    versionNumber: z.number().int().min(1),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    status: z.string().min(1),
    planningAssumptions: z.array(z.record(z.string(), z.unknown())),
    constraints: z.array(z.record(z.string(), z.unknown())),
    horizons: z.array(z.record(z.string(), z.unknown())),
    milestones: z.array(z.record(z.string(), z.unknown())),
    epics: z.array(z.record(z.string(), z.unknown())),
    backlogCandidates: z.array(z.record(z.string(), z.unknown())),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .strict();

export const versionedProjectRoadmapSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().optional(),
    projectId: z.string().min(1),
    title: z.string().min(1),
    status: z.string().min(1),
    activeVersionId: z.string().optional(),
    latestVersionId: z.string().optional(),
    activeVersion: projectRoadmapVersionSchema.optional(),
    versions: z.array(projectRoadmapVersionSchema),
    createdBy: z.string().min(1),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .strict();

export const versionedProjectRoadmapListResponseSchema = z.object({
  items: z.array(versionedProjectRoadmapSchema),
});

export const projectRoadmapPromptResponseSchema = z
  .object({
    prompt: z.string().min(1),
    promptTemplateVersion: z.string().min(1),
    contractVersion: z.string().min(1),
    expectedSchemaVersion: z.string().min(1),
    snapshot: projectContextSnapshotSchema,
    instructions: z.array(z.string().min(1)),
  })
  .strict();

export const projectRoadmapImportIssueSchema = z
  .object({ path: z.string().min(1), message: z.string().min(1) })
  .strict();

export const projectRoadmapImportPreviewResponseSchema = z
  .object({
    valid: z.literal(true),
    previewToken: z.string().min(1),
    contractVersion: z.string().min(1),
    promptTemplateVersion: z.string().min(1),
    warnings: z.array(projectRoadmapImportIssueSchema),
    errors: z.array(projectRoadmapImportIssueSchema),
    summary: z
      .object({
        milestones: z.number().int().min(0),
        epics: z.number().int().min(0),
        backlogCandidates: z.number().int().min(0),
      })
      .strict(),
    roadmap: z.record(z.string(), z.unknown()),
    milestones: z.array(z.record(z.string(), z.unknown())),
    epics: z.array(z.record(z.string(), z.unknown())),
    backlogCandidates: z.array(z.record(z.string(), z.unknown())),
  })
  .strict();

export const projectBacklogItemStatusSchema = z.enum([
  "UNREFINED",
  "READY",
  "SELECTED_FOR_SPRINT",
  "ARCHIVED",
]);

export const projectBacklogItemTypeSchema = z.enum([
  "STORY",
  "TASK",
  "BUG",
  "SPIKE",
  "ENABLER",
]);

export const projectBacklogItemSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    roadmapId: z.string().min(1),
    roadmapVersionId: z.string().min(1),
    milestoneId: z.string().min(1),
    milestoneKey: z.string().min(1),
    milestoneTitle: z.string().min(1),
    epicId: z.string().min(1),
    epicKey: z.string().min(1),
    epicTitle: z.string().min(1),
    title: z.string().min(1),
    description: z.string(),
    type: projectBacklogItemTypeSchema,
    priority: z.number().int().min(0),
    estimate: z.record(z.string(), z.unknown()),
    status: projectBacklogItemStatusSchema,
    acceptanceCriteria: z.array(z.string()),
    sourceReferences: z.array(z.record(z.string(), z.unknown())),
    traceability: z.record(z.string(), z.unknown()),
    order: z.number().int().min(0),
    assigneeId: z.string().optional(),
    sourceCandidateKey: z.string().optional(),
    version: z.number().int().min(1),
    createdBy: z.string().min(1),
    updatedBy: z.string().min(1),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
    archivedAt: z.string().optional(),
  })
  .strict();

export const projectBacklogCandidatePreviewSchema = projectBacklogItemSchema
  .omit({
    id: true,
    organizationId: true,
    projectId: true,
    version: true,
    createdBy: true,
    updatedBy: true,
    createdAt: true,
    updatedAt: true,
    archivedAt: true,
  })
  .extend({
    status: z.enum(["UNREFINED", "READY"]),
    alreadyImported: z.boolean(),
  })
  .strict();

export const projectBacklogListResponseSchema = z
  .object({
    activeRoadmap: versionedProjectRoadmapSchema.optional(),
    items: z.array(projectBacklogItemSchema),
  })
  .strict();

export const projectBacklogImportPreviewResponseSchema = z
  .object({
    valid: z.boolean(),
    previewToken: z.string(),
    roadmapId: z.string(),
    roadmapVersionId: z.string(),
    roadmapVersionLabel: z.string(),
    snapshotId: z.string(),
    warnings: z.array(projectRoadmapImportIssueSchema),
    errors: z.array(projectRoadmapImportIssueSchema),
    summary: z
      .object({
        candidates: z.number().int().min(0),
        alreadyImported: z.number().int().min(0),
        willCreate: z.number().int().min(0),
      })
      .strict(),
    candidates: z.array(projectBacklogCandidatePreviewSchema),
  })
  .strict();

export const projectBacklogImportCommitResponseSchema = z
  .object({
    committed: z.literal(true),
    created: z.array(projectBacklogItemSchema),
    skipped: z.array(projectBacklogItemSchema),
    items: z.array(projectBacklogItemSchema),
    summary: z.object({ created: z.number(), skipped: z.number() }).strict(),
  })
  .strict();

export const projectBacklogReorderResponseSchema = z
  .object({ items: z.array(projectBacklogItemSchema) })
  .strict();

export const projectSprintStatusSchema = z.enum([
  "PLANNING",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
]);

export const projectSprintBoardStatusSchema = z.enum([
  "TO_DO",
  "IN_PROGRESS",
  "REVIEW",
  "BLOCKED",
  "DONE",
]);

export const projectSprintItemSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    sprintId: z.string().min(1),
    backlogItemId: z.string().min(1),
    roadmapId: z.string().min(1),
    roadmapVersionId: z.string().min(1),
    milestoneId: z.string().min(1),
    epicId: z.string().min(1),
    title: z.string().min(1),
    description: z.string(),
    type: projectBacklogItemTypeSchema,
    priority: z.number().int().min(0),
    estimate: z.record(z.string(), z.unknown()),
    boardStatus: projectSprintBoardStatusSchema,
    order: z.number().int().min(0),
    version: z.number().int().min(1),
    sourceBacklogVersion: z.number().int().min(1),
    createdBy: z.string().min(1),
    updatedBy: z.string().min(1),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .strict();

export const projectSprintSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    name: z.string().min(1),
    goal: z.string(),
    status: projectSprintStatusSchema,
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    startedAt: z.string().optional(),
    completedAt: z.string().optional(),
    cancelledAt: z.string().optional(),
    active: z.boolean(),
    version: z.number().int().min(1),
    createdBy: z.string().min(1),
    updatedBy: z.string().min(1),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
    items: z.array(projectSprintItemSchema),
  })
  .strict();

export const projectSprintListResponseSchema = z
  .object({ items: z.array(projectSprintSchema) })
  .strict();

export const projectActivityResourceKindSchema = z.enum([
  "PROJECT",
  "DOCUMENTATION",
  "DOCUMENT_PAGE",
  "CONTEXT_SNAPSHOT",
  "ROADMAP",
  "BACKLOG",
  "BACKLOG_ITEM",
  "SPRINT",
  "SPRINT_ITEM",
  "TEAM_MEMBER",
  "ACTIVITY",
]);

export const projectActivityEventTypeSchema = z.enum([
  "PROJECT_CREATED",
  "DOCUMENTATION_IMPORTED",
  "DOCUMENT_PAGE_CREATED",
  "DOCUMENT_PAGE_UPDATED",
  "DOCUMENT_PAGE_SUBMITTED",
  "DOCUMENT_PAGE_APPROVED",
  "DOCUMENT_PAGE_ARCHIVED",
  "CONTEXT_SNAPSHOT_CREATED",
  "ROADMAP_IMPORTED",
  "ROADMAP_ACTIVATED",
  "ROADMAP_ARCHIVED",
  "BACKLOG_IMPORTED",
  "BACKLOG_ITEM_CREATED",
  "BACKLOG_ITEM_UPDATED",
  "BACKLOG_REORDERED",
  "BACKLOG_ITEM_ARCHIVED",
  "SPRINT_CREATED",
  "SPRINT_ITEMS_ADDED",
  "SPRINT_STARTED",
  "SPRINT_BOARD_MOVED",
  "SPRINT_ITEM_REMOVED",
  "SPRINT_COMPLETED",
  "SPRINT_CANCELLED",
  "TEAM_MEMBER_CREATED",
  "TEAM_MEMBER_UPDATED",
  "TEAM_MEMBER_DEACTIVATED",
  "TEAM_MEMBER_ACTIVATED",
]);

export const projectActivityCategorySchema = z.enum([
  "PROJECT",
  "DOCUMENTATION",
  "SNAPSHOT",
  "ROADMAP",
  "BACKLOG",
  "SCRUM",
  "TEAM",
]);

export const projectActivityResourceSchema = z
  .object({
    kind: projectActivityResourceKindSchema,
    id: z.string().min(1).optional(),
    label: z.string().optional(),
    href: z.string().min(1).optional(),
  })
  .strict();

export const projectActivityEventSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    type: projectActivityEventTypeSchema,
    category: projectActivityCategorySchema,
    title: z.string().min(1),
    summary: z.string().min(1),
    actor: z
      .object({
        id: z.string().min(1),
        displayName: z.string().optional(),
        email: z.string().optional(),
      })
      .strict(),
    occurredAt: z.string().min(1),
    resource: projectActivityResourceSchema.extend({ id: z.string().min(1) }),
    relatedResources: z.array(projectActivityResourceSchema),
    metadata: z.record(z.string(), z.unknown()),
  })
  .strict();

export const projectActivityResponseSchema = z
  .object({
    items: z.array(projectActivityEventSchema),
    nextCursor: z.string().optional(),
  })
  .strict();

export const projectMembershipRoleSchema = z.enum([
  "PROJECT_LEAD",
  "PRODUCT_OWNER",
  "ENGINEER",
  "DESIGNER",
  "QA",
  "STAKEHOLDER",
  "OBSERVER",
]);

export const projectMembershipStatusSchema = z.enum([
  "PLANNED",
  "ACTIVE",
  "INACTIVE",
]);

export const projectMembershipSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    userId: z.string().optional(),
    displayName: z.string().min(1),
    email: z.string().optional(),
    role: projectMembershipRoleSchema,
    capacity: z.number().int().min(1).max(80),
    capacityUnit: z.literal("HOURS_PER_WEEK"),
    status: projectMembershipStatusSchema,
    version: z.number().int().min(1),
    createdBy: z.string().min(1),
    updatedBy: z.string().min(1),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
    deactivatedAt: z.string().optional(),
  })
  .strict();

export const projectTeamResponseSchema = z
  .object({
    items: z.array(projectMembershipSchema),
    capacityUnit: z.literal("HOURS_PER_WEEK"),
    activeCapacity: z.number().int().min(0),
  })
  .strict();

export const missionStatusSchema = z.enum([
  "DRAFT",
  "PLANNED",
  "READY",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "FAILED",
]);
export const missionAssignmentStatusSchema = z.enum(["UNASSIGNED", "ASSIGNED", "ACCEPTED", "REJECTED"]);
export const missionReviewStatusSchema = z.enum(["NOT_READY", "PENDING_REVIEW", "REVIEWED_CLOSED"]);
export const missionPrioritySchema = z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]);

export const missionMediaAssetSchema = z.object({
  id: z.string().min(1),
  missionId: z.string().min(1),
  cloudinaryPublicId: z.string().min(1),
  secureUrl: z.string().min(1),
  resourceType: z.enum(["image", "video"]),
  originalFilename: z.string().optional(),
  uploadedBy: z.string().min(1),
  uploadedAt: z.string().min(1),
  lockedAt: z.string().optional(),
});

const scheduledWindowSchema = z.object({
  startsAt: z.string().min(1).optional(),
  endsAt: z.string().optional(),
});

const assignedPilotSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
});

export const missionSummarySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  projectId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: missionStatusSchema,
  reviewStatus: missionReviewStatusSchema,
  assignmentStatus: missionAssignmentStatusSchema,
  priority: missionPrioritySchema,
  scheduledWindow: scheduledWindowSchema.optional(),
  assignedPilotId: z.string().nullable().optional(),
  assignedPilot: assignedPilotSchema.nullable().optional(),
});

export const missionListResponseSchema = z.object({
  items: z.array(missionSummarySchema),
});

export const missionDetailResponseSchema = missionSummarySchema.extend({
  buildingName: z.string().optional(),
  address: z.string().optional(),
  coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
  customerServiceObservations: z.string().optional(),
  assignedAt: z.string().optional(),
  assignedBy: z.string().optional(),
  pilotAcceptedAt: z.string().optional(),
  pilotRejectedAt: z.string().optional(),
  pilotRejectionObservations: z.string().optional(),
  startedAt: z.string().optional(),
  pilotCompletedAt: z.string().optional(),
  pilotObservations: z.string().optional(),
  reviewedClosedAt: z.string().optional(),
  reviewedClosedBy: z.string().optional(),
  reviewObservations: z.string().optional(),
  cancelledAt: z.string().optional(),
  failureObservations: z.string().optional(),
  media: z.array(missionMediaAssetSchema),
  eventId: z.string().optional(),
});

export const missionCompleteResponseSchema = z.object({
  missionId: z.string().min(1),
  status: missionStatusSchema,
  assignmentStatus: missionAssignmentStatusSchema.optional(),
  reviewStatus: missionReviewStatusSchema.optional(),
  eventId: z.string().optional(),
  alreadyCompleted: z.boolean().optional(),
});

export const missionCommandResponseSchema = missionCompleteResponseSchema;
export const missionMediaUploadResponseSchema = missionMediaAssetSchema.extend({
  eventId: z.string().optional(),
});

export const notificationSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  userId: z.string().min(1),
  type: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  resourceType: z.string().min(1),
  resourceId: z.string().min(1),
  eventId: z.string().min(1),
  readAt: z.string().optional(),
  createdAt: z.string().min(1),
});

export const notificationListResponseSchema = z.object({
  items: z.array(notificationSchema),
});

export const markAllNotificationsReadResponseSchema = z.object({ ok: z.boolean() });

export const mediaBatchSchema = z.object({
  id: z.string().min(1),
  missionId: z.string().min(1),
  projectId: z.string().min(1),
  key: z.string().min(1),
  status: z.string().min(1),
});

export const mediaBatchListResponseSchema = z.object({
  items: z.array(mediaBatchSchema),
});

export const opportunitySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  clientId: z.string().min(1),
  projectId: z.string().optional(),
  name: z.string().min(1),
  status: z.string().min(1),
});

export const opportunityListResponseSchema = z.object({
  items: z.array(opportunitySchema),
});

export const deliverableSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  projectId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
});

export const deliverableListResponseSchema = z.object({
  items: z.array(deliverableSchema),
});

export const invoiceRequestSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  projectId: z.string().min(1),
  clientId: z.string().min(1),
  key: z.string().min(1),
  amountCents: z.number(),
  currency: z.string().min(1),
  status: z.string().min(1),
});

export const invoiceRequestListResponseSchema = z.object({
  items: z.array(invoiceRequestSchema),
});

export const accessPermissionSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  moduleKey: z.string().min(1),
  resourceKey: z.string().min(1),
  actionKey: z.string().min(1),
  description: z.string().optional(),
});

export const accessPermissionListResponseSchema = z.object({
  items: z.array(accessPermissionSchema),
});

export const accessRoleSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
  version: z.number(),
  systemDefined: z.boolean(),
  permissionKeys: z.array(z.string().min(1)),
});

export const accessRoleListResponseSchema = z.object({
  items: z.array(accessRoleSchema),
});

export const accessCreateRoleResponseSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  version: z.number(),
});

export const accessRolePermissionPayloadSchema = z.object({
  permissionKeys: z.array(z.string().min(1)),
});

export const accessRolePermissionResponseSchema = z.object({
  id: z.string().min(1),
  version: z.number(),
});

export const accessScopeTypeSchema = z.enum([
  "ORGANIZATION",
  "MODULE",
  "PROJECT",
  "CLIENT",
  "MISSION",
  "MEDIA_BATCH",
  "SAMPLE",
  "DELIVERABLE",
  "INVOICE",
  "ENVIRONMENT",
]);

export const accessUserSchema = z.object({
  id: z.string().min(1),
  email: z.string().min(1),
  displayName: z.string().min(1),
  status: z.string().min(1),
});

export const accessUserListResponseSchema = z.object({
  items: z.array(accessUserSchema),
});

export const accessRoleAssignmentSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  principalType: z.string().min(1),
  principalId: z.string().min(1),
  roleId: z.string().min(1),
  roleKey: z.string().optional(),
  roleName: z.string().optional(),
  scopeType: accessScopeTypeSchema,
  scopeId: z.string().min(1),
  status: z.string().min(1),
  validFrom: z.string().optional(),
  validTo: z.string().optional(),
  assignedBy: z.string().min(1),
  createdAt: z.string().min(1),
});

export const accessRoleAssignmentListResponseSchema = z.object({
  items: z.array(accessRoleAssignmentSchema),
});

export const accessRoleAssignmentPayloadSchema = z.object({
  organizationId: z.string().min(1),
  principalId: z.string().min(1),
  roleId: z.string().min(1),
  scopeType: accessScopeTypeSchema,
  scopeId: z.string().min(1),
});

export const accessRoleAssignmentResponseSchema = z.object({
  id: z.string().min(1),
});

export const projectConnectorMirrorStatusSchema = z.enum([
  "CREATED",
  "CONNECTED",
  "BLOCKED",
  "REVOKED",
]);

export const projectConnectorEndpointMirrorSchema = z
  .object({
    id: z.string().min(1),
    key: z.string().min(1),
    name: z.string().min(1),
    method: z.enum(["GET", "POST"]),
    path: z.string().min(1),
    status: z.enum(["ACTIVE"]),
  })
  .strict();

export const projectConnectorMirrorSchema = z
  .object({
    id: z.string().min(1),
    organizationId: z.string().min(1),
    projectId: z.string().min(1),
    remoteConnectionId: z.string().min(1),
    remoteConnectorId: z.string().min(1).optional(),
    connectorKey: z.string().min(1).optional(),
    connectorName: z.string().min(1).optional(),
    projectKey: z.string().min(1),
    host: z.string().min(1),
    apiKeyPrefix: z.string().min(1).optional(),
    status: projectConnectorMirrorStatusSchema,
    connectedAt: z.string().min(1).optional(),
    blockedAt: z.string().min(1).optional(),
    blockedReason: z.string().min(1).optional(),
    revokedAt: z.string().min(1).optional(),
    revokeReason: z.string().min(1).optional(),
    lastSyncedAt: z.string().min(1).optional(),
    lastUsedAt: z.string().min(1).optional(),
    endpoints: z.array(projectConnectorEndpointMirrorSchema),
    createdByUserId: z.string().min(1),
    updatedByUserId: z.string().min(1).optional(),
    createdAt: z.string().min(1).optional(),
    updatedAt: z.string().min(1).optional(),
  })
  .strict();

export const projectConnectorMirrorListResponseSchema = z
  .object({
    items: z.array(projectConnectorMirrorSchema),
  })
  .strict();

export const projectConnectorMirrorDetailResponseSchema =
  projectConnectorMirrorSchema;

export const connectProjectConnectorInputSchema = z
  .object({
    projectKey: z.string().min(1),
    host: z.string().min(1),
    apiKey: z.string().min(1),
  })
  .strict();

export const connectProjectConnectorResponseSchema = projectConnectorMirrorSchema;
export const syncProjectConnectorResponseSchema = projectConnectorMirrorSchema;

export type ApiErrorPayload = z.infer<typeof apiErrorPayloadSchema>;
export type AuthCapabilitiesResponse = z.infer<
  typeof authCapabilitiesResponseSchema
>;
export type AuthMeResponse = z.infer<typeof authMeResponseSchema>;
export type AuthWebSessionResponse = z.infer<
  typeof authWebSessionResponseSchema
>;
export type Project = z.infer<typeof projectSchema>;
export type ProjectDetail = z.infer<typeof projectDetailSchema>;
export type ProjectKind = z.infer<typeof projectKindSchema>;
export type ProjectReadiness = z.infer<typeof projectReadinessSchema>;
export type ProjectDocumentation = z.infer<typeof projectDocumentationSchema>;
export type ProjectDocumentationChecklistItem = z.infer<
  typeof projectDocumentationChecklistItemSchema
>;
export type ProjectDocumentationUpdatePayload = z.infer<
  typeof projectDocumentationUpdatePayloadSchema
>;
export type ProjectDocumentPage = z.infer<typeof projectDocumentPageSchema>;
export type ProjectDocumentationPromptResponse = z.infer<
  typeof projectDocumentationPromptResponseSchema
>;
export type ProjectDocumentImportIssue = z.infer<
  typeof projectDocumentImportIssueSchema
>;
export type ProjectDocumentImportPreviewResponse = z.infer<
  typeof projectDocumentImportPreviewResponseSchema
>;
export type ProjectDocumentImportCommitResponse = z.infer<
  typeof projectDocumentImportCommitResponseSchema
>;
export type ProjectContextSnapshot = z.infer<
  typeof projectContextSnapshotSchema
>;
export type ProjectDocumentPageStatus = z.infer<
  typeof documentPageStatusSchema
>;
export type ProjectDocumentPageType = z.infer<typeof documentPageTypeSchema>;
export type ProjectDocumentPageCreatePayload = z.infer<
  typeof projectDocumentPageCreatePayloadSchema
>;
export type ProjectDocumentPageUpdatePayload = z.infer<
  typeof projectDocumentPageUpdatePayloadSchema
>;
export type ProjectRoadmap = z.infer<typeof projectRoadmapSchema>;
export type ProjectRoadmapUpdatePayload = z.infer<
  typeof projectRoadmapUpdatePayloadSchema
>;
export type VersionedProjectRoadmap = z.infer<
  typeof versionedProjectRoadmapSchema
>;
export type ProjectRoadmapVersion = z.infer<typeof projectRoadmapVersionSchema>;
export type ProjectRoadmapPromptResponse = z.infer<
  typeof projectRoadmapPromptResponseSchema
>;
export type ProjectRoadmapImportIssue = z.infer<
  typeof projectRoadmapImportIssueSchema
>;
export type ProjectRoadmapImportPreviewResponse = z.infer<
  typeof projectRoadmapImportPreviewResponseSchema
>;
export type ProjectBacklogItem = z.infer<typeof projectBacklogItemSchema>;
export type ProjectBacklogItemStatus = z.infer<
  typeof projectBacklogItemStatusSchema
>;
export type ProjectBacklogItemType = z.infer<
  typeof projectBacklogItemTypeSchema
>;
export type ProjectBacklogListResponse = z.infer<
  typeof projectBacklogListResponseSchema
>;
export type ProjectBacklogImportPreviewResponse = z.infer<
  typeof projectBacklogImportPreviewResponseSchema
>;
export type ProjectBacklogImportCommitResponse = z.infer<
  typeof projectBacklogImportCommitResponseSchema
>;
export type ProjectBacklogReorderResponse = z.infer<
  typeof projectBacklogReorderResponseSchema
>;
export type ProjectSprintStatus = z.infer<typeof projectSprintStatusSchema>;
export type ProjectSprintBoardStatus = z.infer<
  typeof projectSprintBoardStatusSchema
>;
export type ProjectSprintItem = z.infer<typeof projectSprintItemSchema>;
export type ProjectSprint = z.infer<typeof projectSprintSchema>;
export type ProjectSprintListResponse = z.infer<
  typeof projectSprintListResponseSchema
>;
export type ProjectActivityResourceKind = z.infer<
  typeof projectActivityResourceKindSchema
>;
export type ProjectActivityEventType = z.infer<
  typeof projectActivityEventTypeSchema
>;
export type ProjectActivityCategory = z.infer<
  typeof projectActivityCategorySchema
>;
export type ProjectActivityResource = z.infer<
  typeof projectActivityResourceSchema
>;
export type ProjectActivityEvent = z.infer<typeof projectActivityEventSchema>;
export type ProjectActivityResponse = z.infer<
  typeof projectActivityResponseSchema
>;
export type ProjectMembershipRole = z.infer<typeof projectMembershipRoleSchema>;
export type ProjectMembershipStatus = z.infer<
  typeof projectMembershipStatusSchema
>;
export type ProjectMembership = z.infer<typeof projectMembershipSchema>;
export type ProjectTeamResponse = z.infer<typeof projectTeamResponseSchema>;
export type AccessPermissionListResponse = z.infer<
  typeof accessPermissionListResponseSchema
>;
export type AccessPermission = z.infer<typeof accessPermissionSchema>;
export type AccessRoleListResponse = z.infer<
  typeof accessRoleListResponseSchema
>;
export type AccessRole = z.infer<typeof accessRoleSchema>;
export type AccessCreateRoleResponse = z.infer<
  typeof accessCreateRoleResponseSchema
>;
export type AccessRolePermissionPayload = z.infer<
  typeof accessRolePermissionPayloadSchema
>;
export type AccessRolePermissionResponse = z.infer<
  typeof accessRolePermissionResponseSchema
>;
export type AccessScopeType = z.infer<typeof accessScopeTypeSchema>;
export type AccessUserListResponse = z.infer<
  typeof accessUserListResponseSchema
>;
export type AccessUser = z.infer<typeof accessUserSchema>;
export type AccessRoleAssignmentListResponse = z.infer<
  typeof accessRoleAssignmentListResponseSchema
>;
export type AccessRoleAssignment = z.infer<typeof accessRoleAssignmentSchema>;
export type AccessRoleAssignmentPayload = z.infer<
  typeof accessRoleAssignmentPayloadSchema
>;
export type AccessRoleAssignmentResponse = z.infer<
  typeof accessRoleAssignmentResponseSchema
>;
export type ProjectConnectorMirrorStatus = z.infer<
  typeof projectConnectorMirrorStatusSchema
>;
export type ProjectConnectorEndpointMirror = z.infer<
  typeof projectConnectorEndpointMirrorSchema
>;
export type ProjectConnectorMirror = z.infer<
  typeof projectConnectorMirrorSchema
>;
export type ProjectConnectorMirrorListResponse = z.infer<
  typeof projectConnectorMirrorListResponseSchema
>;
export type ConnectProjectConnectorInput = z.infer<
  typeof connectProjectConnectorInputSchema
>;
