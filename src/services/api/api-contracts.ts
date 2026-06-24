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
  activeOrganizationId: z.string().nullable().optional().transform((value) => value ?? null),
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
  activeOrganizationId: z.string().nullable().optional().transform((value) => value ?? null),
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

export const projectSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  clientId: z.string().min(1),
  status: z.string().min(1),
});

export const projectListResponseSchema = z.object({
  items: z.array(projectSchema),
});

export const projectDetailSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  clientId: z.string().min(1),
  status: z.string().min(1),
  accessRoleIds: z.array(z.string().min(1)),
});

export const projectDocumentationChecklistItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  required: z.boolean(),
  completed: z.boolean(),
});

export const projectDocumentationSchema = z.object({
  id: z.string().min(1).optional(),
  projectId: z.string().min(1),
  parentPageId: z.string().optional(),
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().optional(),
  bodyMarkdown: z.string().optional(),
  pageType: z.string().optional(),
  status: z.string().min(1),
  version: z.number().int().min(1),
  sortOrder: z.number().int().min(0).optional(),
  checklist: z.array(projectDocumentationChecklistItemSchema),
  createdBy: z.string().min(1),
  updatedBy: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const projectRoadmapItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  status: z.string().min(1),
  owners: z.array(z.string().min(1)).optional(),
  dependencies: z.array(z.string().min(1)).optional(),
  deliveryRisk: z.string().optional(),
});

export const projectRoadmapSchema = z.object({
  id: z.string().min(1).optional(),
  projectId: z.string().min(1),
  title: z.string().min(1),
  status: z.string().min(1),
  version: z.number().int().min(1),
  horizonMonths: z.number().int().min(1).optional(),
  notes: z.string().optional(),
  items: z.array(projectRoadmapItemSchema),
  createdBy: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const missionSummarySchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  projectId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
});

export const missionListResponseSchema = z.object({
  items: z.array(missionSummarySchema),
});

export const missionDetailResponseSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  projectId: z.string().min(1),
  status: z.string().min(1),
});

export const missionCompleteResponseSchema = z.object({
  missionId: z.string().min(1),
  status: z.string().min(1),
  eventId: z.string().optional(),
  alreadyCompleted: z.boolean().optional(),
});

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

export type ApiErrorPayload = z.infer<typeof apiErrorPayloadSchema>;
export type AuthCapabilitiesResponse = z.infer<typeof authCapabilitiesResponseSchema>;
export type AuthMeResponse = z.infer<typeof authMeResponseSchema>;
export type AuthWebSessionResponse = z.infer<typeof authWebSessionResponseSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ProjectDetail = z.infer<typeof projectDetailSchema>;
export type ProjectDocumentation = z.infer<typeof projectDocumentationSchema>;
export type ProjectRoadmap = z.infer<typeof projectRoadmapSchema>;
export type AccessPermissionListResponse = z.infer<typeof accessPermissionListResponseSchema>;
export type AccessPermission = z.infer<typeof accessPermissionSchema>;
export type AccessRoleListResponse = z.infer<typeof accessRoleListResponseSchema>;
export type AccessRole = z.infer<typeof accessRoleSchema>;
export type AccessCreateRoleResponse = z.infer<typeof accessCreateRoleResponseSchema>;
export type AccessRolePermissionPayload = z.infer<typeof accessRolePermissionPayloadSchema>;
export type AccessRolePermissionResponse = z.infer<typeof accessRolePermissionResponseSchema>;
export type AccessScopeType = z.infer<typeof accessScopeTypeSchema>;
export type AccessUserListResponse = z.infer<typeof accessUserListResponseSchema>;
export type AccessUser = z.infer<typeof accessUserSchema>;
export type AccessRoleAssignmentListResponse = z.infer<typeof accessRoleAssignmentListResponseSchema>;
export type AccessRoleAssignment = z.infer<typeof accessRoleAssignmentSchema>;
export type AccessRoleAssignmentPayload = z.infer<typeof accessRoleAssignmentPayloadSchema>;
export type AccessRoleAssignmentResponse = z.infer<typeof accessRoleAssignmentResponseSchema>;
