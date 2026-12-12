/**
 * @ojt-dtr/api-contracts
 *
 * Request/response contract types for the REST API, organized by
 * domain module. Entity types are imported from
 * @ojt-dtr/shared-types — this package does NOT redeclare them.
 *
 * NAMING CONVENTION (approved Phase 1.1):
 * - These TypeScript types use camelCase (internal convention).
 * - The HTTP wire format uses snake_case JSON fields
 *   (see docs/api/rest-api-contract.md).
 * - A serializer/deserializer in each client and in the backend
 *   Express layer is RESPONSIBLE for the snake_case <-> camelCase
 *   mapping (e.g. key-case transform middleware). Contract authors
 *   must keep field semantics identical across the mapping.
 *
 * All routes are versioned under /api/v1.
 * Auth: web clients use HttpOnly session cookies + CSRF token;
 * mobile clients use Bearer access tokens + refresh tokens.
 * See docs/api/rest-api-contract.md §1.5 and
 * docs/architecture/authentication-workflow.md.
 */

import type {
  UUID,
  ISODateString,
  RoleName,
  Role,
  User,
  UserSummary,
  UserRoleAssignment,
  Session,
  Organization,
  Department,
  InternshipSite,
  Batch,
  BatchCoordinator,
  InternProfile,
  SupervisorProfile,
  CoordinatorProfile,
  SupervisorAssignment,
  AttendanceStatus,
  AttendanceRecord,
  AttendanceEvent,
  AttendanceAdjustment,
  AttendanceVerification,
  HourLedgerEntry,
  HourSummary,
  Policy,
  PolicyVersion,
  PolicyRules,
  Document,
  DocumentType,
  DocumentStatus,
  RequirementChecklistItem,
  RequirementType,
  RequirementStatus,
  DailyActivity,
  PerformanceEvaluation,
  Notification,
  NotificationType,
  AuditLog,
  ClientSyncStatus,
  SyncMetadataStatus,
  SyncEvent,
  SyncResult,
  SyncMetadata,
  RegisteredDevice,
  AuthTokens,
  AuthResponse,
  DeviceInfo,
  LoginRequest,
  GoogleLoginRequest,
  RefreshRequest,
  RefreshResponse,
  LinkGoogleRequest,
  UnlinkGoogleRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  AcceptInvitationRequest,
  ApiResponse,
  PaginatedResponse,
  PaginationMeta,
  ReportType,
  ReportFormat,
} from '@ojt-dtr/shared-types';

// ============================================================
// Re-exports for convenience
// ============================================================

export type {
  UUID,
  ISODateString,
  RoleName,
  Role,
  User,
  UserSummary,
  UserRoleAssignment,
  Session,
  Organization,
  Department,
  InternshipSite,
  Batch,
  BatchCoordinator,
  InternProfile,
  SupervisorProfile,
  CoordinatorProfile,
  SupervisorAssignment,
  AttendanceStatus,
  AttendanceRecord,
  AttendanceEvent,
  AttendanceAdjustment,
  AttendanceVerification,
  HourLedgerEntry,
  HourSummary,
  Policy,
  PolicyVersion,
  PolicyRules,
  Document,
  DocumentType,
  DocumentStatus,
  RequirementChecklistItem,
  RequirementType,
  RequirementStatus,
  DailyActivity,
  PerformanceEvaluation,
  Notification,
  NotificationType,
  AuditLog,
  ClientSyncStatus,
  SyncMetadataStatus,
  SyncEvent,
  SyncResult,
  SyncMetadata,
  RegisteredDevice,
  AuthTokens,
  AuthResponse,
  DeviceInfo,
  ApiResponse,
  PaginatedResponse,
  PaginationMeta,
  ReportType,
  ReportFormat,
};

// ============================================================
// Auth contracts — /api/v1/auth, /api/v1/users/me
// ============================================================

export interface AuthContract {
  /** POST /auth/google */
  googleLogin: { request: GoogleLoginRequest; response: AuthResponse };
  /** POST /auth/login */
  login: { request: LoginRequest; response: AuthResponse };
  /** POST /auth/refresh */
  refresh: { request: RefreshRequest; response: RefreshResponse };
  /** POST /auth/logout */
  logout: { request: void; response: { success: boolean; message: string } };
  /** POST /auth/link-google */
  linkGoogle: { request: LinkGoogleRequest; response: AuthResponse };
  /** POST /auth/unlink-google */
  unlinkGoogle: { request: UnlinkGoogleRequest; response: { success: boolean } };
  /** POST /auth/forgot-password */
  forgotPassword: {
    request: ForgotPasswordRequest;
    response: { success: boolean; message: string };
  };
  /** POST /auth/reset-password */
  resetPassword: {
    request: ResetPasswordRequest;
    response: { success: boolean; message: string };
  };
  /** POST /auth/verify-email */
  verifyEmail: {
    request: VerifyEmailRequest;
    response: { success: boolean; message: string };
  };
  /** POST /auth/accept-invitation */
  acceptInvitation: {
    request: AcceptInvitationRequest;
    response: AuthResponse;
  };
  /** GET /auth/sessions — list own sessions/devices */
  listSessions: { request: void; response: Session[] };
  /** DELETE /auth/sessions/:id — revoke one session */
  revokeSession: { request: { id: UUID }; response: { success: boolean } };
}

export interface UserSelfContract {
  /** GET /users/me */
  getMe: { request: void; response: User };
  /** PUT /users/me */
  updateMe: {
    request: { firstName?: string; lastName?: string; phone?: string };
    response: User;
  };
  /** PUT /users/me/password */
  changePassword: {
    request: ChangePasswordRequest;
    response: { success: boolean; message: string };
  };
}

// ============================================================
// User management contracts — /api/v1/users (admin)
// ============================================================

export interface ListUsersRequest {
  role?: RoleName;
  departmentId?: UUID;
  batchId?: UUID;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  role: RoleName;
  departmentId?: UUID;
  batchId?: UUID;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  isActive?: boolean;
}

export interface CreateInvitationRequest {
  email: string;
  role: RoleName;
  firstName?: string;
  lastName?: string;
}

export interface UserContract {
  /** GET /users */
  list: {
    request: ListUsersRequest;
    response: PaginatedResponse<UserSummary>;
  };
  /** GET /users/:id */
  getById: { request: { id: UUID }; response: User };
  /** POST /users */
  create: {
    request: CreateUserRequest;
    response: User & { temporaryPassword?: string };
  };
  /** POST /users/invitations — send invite email (FR-AUTH-011) */
  invite: {
    request: CreateInvitationRequest;
    response: { success: boolean; message: string };
  };
  /** PUT /users/:id */
  update: {
    request: { id: UUID } & UpdateUserRequest;
    response: User;
  };
  /** PUT /users/:id/role */
  updateRole: {
    request: { id: UUID; role: RoleName };
    response: User;
  };
  /** PUT /users/:id/roles — replace full role set */
  updateRoles: {
    request: { id: UUID; roleIds: UUID[] };
    response: User;
  };
  /** DELETE /users/:id — soft-delete/deactivate */
  deactivate: { request: { id: UUID }; response: void };
  /** PUT /users/:id/reactivate */
  reactivate: { request: { id: UUID }; response: User };
  /** GET /users/:id/roles — role assignments */
  listRoleAssignments: {
    request: { id: UUID };
    response: UserRoleAssignment[];
  };
}

// ============================================================
// Organization contracts — /api/v1/organization
// ============================================================

export interface ListDepartmentsRequest {
  isActive?: boolean;
  search?: string;
}

export interface CreateDepartmentRequest {
  name: string;
  code: string;
  description?: string;
  headUserId?: UUID;
}

export interface UpdateDepartmentRequest {
  name?: string;
  code?: string;
  description?: string;
  headUserId?: UUID;
  isActive?: boolean;
}

export interface CreateSiteRequest {
  name: string;
  code: string;
  address?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface UpdateSiteRequest {
  name?: string;
  code?: string;
  address?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  isActive?: boolean;
}

export interface ListBatchesRequest {
  isActive?: boolean;
  year?: number;
}

export interface CreateBatchRequest {
  name: string;
  code: string;
  startDate: ISODateString;
  endDate?: ISODateString;
  totalHoursRequired?: number;
}

export interface UpdateBatchRequest {
  name?: string;
  code?: string;
  startDate?: ISODateString;
  endDate?: ISODateString;
  totalHoursRequired?: number;
  isActive?: boolean;
}

export interface CreateAssignmentRequest {
  /** intern_profiles.id */
  internId: UUID;
  /** users.id of supervisor */
  supervisorId: UUID;
  siteId?: UUID;
}

export interface EndAssignmentRequest {
  reason?: string;
}

export interface AssignBatchCoordinatorRequest {
  /** users.id of coordinator */
  coordinatorId: UUID;
}

export interface OrganizationContract {
  // Departments
  listDepartments: {
    request: ListDepartmentsRequest;
    response: Department[];
  };
  createDepartment: {
    request: CreateDepartmentRequest;
    response: Department;
  };
  updateDepartment: {
    request: { id: UUID } & UpdateDepartmentRequest;
    response: Department;
  };
  // Sites
  listSites: { request: void; response: InternshipSite[] };
  createSite: { request: CreateSiteRequest; response: InternshipSite };
  updateSite: {
    request: { id: UUID } & UpdateSiteRequest;
    response: InternshipSite;
  };
  // Batches
  listBatches: {
    request: ListBatchesRequest;
    response: Batch[];
  };
  getBatch: { request: { id: UUID }; response: Batch };
  createBatch: { request: CreateBatchRequest; response: Batch };
  updateBatch: {
    request: { id: UUID } & UpdateBatchRequest;
    response: Batch;
  };
  // Batch coordinators
  listBatchCoordinators: {
    request: { batchId: UUID };
    response: BatchCoordinator[];
  };
  assignBatchCoordinator: {
    request: { batchId: UUID } & AssignBatchCoordinatorRequest;
    response: BatchCoordinator;
  };
  endBatchCoordinator: {
    request: { batchId: UUID; coordinatorId: UUID };
    response: { success: boolean };
  };
  // Supervisor assignments
  createAssignment: {
    request: CreateAssignmentRequest;
    response: SupervisorAssignment;
  };
  listAssignments: {
    request: { internId?: UUID; supervisorId?: UUID; activeOnly?: boolean };
    response: SupervisorAssignment[];
  };
  endAssignment: {
    request: { id: UUID } & EndAssignmentRequest;
    response: SupervisorAssignment;
  };
  // Intern profiles
  getInternProfile: {
    request: { id: UUID };
    response: InternProfile;
  };
  updateInternProfile: {
    request: {
      id: UUID;
      departmentId?: UUID;
      batchId?: UUID;
      siteId?: UUID;
      supervisorId?: UUID;
      startDate?: ISODateString;
      endDate?: ISODateString;
      status?: InternProfile['status'];
    };
    response: InternProfile;
  };
}

// ============================================================
// Attendance contracts — /api/v1/attendance
// ============================================================

export interface TimeInRequest {
  notes?: string;
  clientEventId?: string;
}

export interface TimeOutRequest {
  breakMinutes?: number;
  notes?: string;
  clientEventId?: string;
}

export interface BreakRequest {
  breakType: 'start' | 'end';
  durationMinutes?: number;
  clientEventId?: string;
}

export interface ListAttendanceRequest {
  /** intern_profiles.id — supervisor/admin filter only */
  internId?: UUID;
  /** users.id — alternative filter where user identity is needed */
  userId?: UUID;
  workDateFrom?: ISODateString;
  workDateTo?: ISODateString;
  status?: AttendanceStatus;
  page?: number;
  limit?: number;
}

export interface AdjustmentRequest {
  adjustmentType: 'correction' | 'manual_entry' | 'void';
  reason: string;
  newValues: Record<string, unknown>;
}

export interface ReviewAdjustmentRequest {
  action: 'approve' | 'reject';
  comments?: string;
}

export interface VerifyRequest {
  action: 'approve' | 'reject' | 'request_clarification';
  comments?: string;
}

export interface ListPendingRequest {
  /** intern_profiles.id */
  internId?: UUID;
  workDateFrom?: ISODateString;
  workDateTo?: ISODateString;
}

export interface HourSummaryRequest {
  /** intern_profiles.id */
  internId?: UUID;
  period?: 'daily' | 'weekly' | 'monthly' | 'total';
  workDateFrom?: ISODateString;
  workDateTo?: ISODateString;
}

export interface AttendanceContract {
  /** GET /attendance/active */
  getActiveShift: { request: void; response: AttendanceRecord | null };
  /** POST /attendance/time-in */
  timeIn: { request: TimeInRequest; response: AttendanceRecord };
  /** POST /attendance/time-out */
  timeOut: { request: TimeOutRequest; response: AttendanceRecord };
  /** POST /attendance/break */
  recordBreak: { request: BreakRequest; response: AttendanceRecord };
  /** GET /attendance */
  list: {
    request: ListAttendanceRequest;
    response: PaginatedResponse<AttendanceRecord>;
  };
  /** GET /attendance/:id */
  getById: { request: { id: UUID }; response: AttendanceRecord };
  /** GET /attendance/:id/events — event history */
  listEvents: {
    request: { id: UUID };
    response: AttendanceEvent[];
  };
  /** GET /attendance/:id/adjustments — adjustment history */
  listAdjustments: {
    request: { id: UUID };
    response: AttendanceAdjustment[];
  };
  /** POST /attendance/:id/adjustments — create correction/manual entry */
  createAdjustment: {
    request: { id: UUID } & AdjustmentRequest;
    response: AttendanceAdjustment;
  };
  /** POST /attendance/adjustments/:id/review — approve/reject adjustment */
  reviewAdjustment: {
    request: { id: UUID } & ReviewAdjustmentRequest;
    response: AttendanceAdjustment;
  };
  /** GET /attendance/adjustments — list adjustments (filterable) */
  listAllAdjustments: {
    request: {
      status?: AdjustmentStatusFilter;
      internId?: UUID;
      page?: number;
      limit?: number;
    };
    response: PaginatedResponse<AttendanceAdjustment>;
  };
  /** POST /attendance/:id/verify — approve/reject/request_clarification */
  verify: {
    request: { id: UUID } & VerifyRequest;
    response: AttendanceRecord;
  };
  /** GET /attendance/pending — supervisor verification queue */
  getPending: {
    request: ListPendingRequest;
    response: AttendanceRecord[];
  };
  /** GET /attendance/hours/summary */
  getHourSummary: {
    request: HourSummaryRequest;
    response: HourSummary;
  };
}

export type AdjustmentStatusFilter = 'pending' | 'approved' | 'rejected';

// ============================================================
// Activities contracts — /api/v1/activities
// ============================================================

export interface ListActivitiesRequest {
  /** intern_profiles.id — supervisor/admin filter */
  internId?: UUID;
  dateFrom?: ISODateString;
  dateTo?: ISODateString;
  page?: number;
  limit?: number;
}

export interface CreateActivityRequest {
  /** intern_profiles.id — required when supervisor logs for intern;
   *  omitted = own activity */
  internId?: UUID;
  date: ISODateString;
  description: string;
  hoursSpent?: number;
}

export interface UpdateActivityRequest {
  date?: ISODateString;
  description?: string;
  hoursSpent?: number;
  supervisorNotes?: string;
}

export interface ActivityContract {
  /** GET /activities */
  list: {
    request: ListActivitiesRequest;
    response: PaginatedResponse<DailyActivity>;
  };
  /** POST /activities */
  create: { request: CreateActivityRequest; response: DailyActivity };
  /** PUT /activities/:id */
  update: {
    request: { id: UUID } & UpdateActivityRequest;
    response: DailyActivity;
  };
}

// ============================================================
// Evaluations contracts — /api/v1/evaluations
// ============================================================

export interface ListEvaluationsRequest {
  /** intern_profiles.id */
  internId?: UUID;
  evaluationPeriod?: string;
}

export interface CreateEvaluationRequest {
  /** intern_profiles.id — required when supervisor evaluates intern */
  internId?: UUID;
  evaluationPeriod: string;
  /** Raw scores — scale pending official clarification. */
  knowledgeScore?: number;
  skillsScore?: number;
  overallScore?: number;
  comments?: string;
}

export interface EvaluationContract {
  /** GET /evaluations */
  list: {
    request: ListEvaluationsRequest;
    response: PerformanceEvaluation[];
  };
  /** POST /evaluations */
  create: {
    request: CreateEvaluationRequest;
    response: PerformanceEvaluation;
  };
  /** GET /evaluations/:id */
  getById: {
    request: { id: UUID };
    response: PerformanceEvaluation;
  };
}

// ============================================================
// Requirements checklist contracts — /api/v1/requirements
// ============================================================

export interface ListRequirementsRequest {
  /** intern_profiles.id */
  internId?: UUID;
  requirementType?: RequirementType;
  status?: RequirementStatus;
}

export interface UpsertRequirementRequest {
  requirementType: RequirementType;
  requirementName: string;
  description?: string;
  dueDate?: ISODateString;
  documentId?: UUID;
}

export interface UpdateRequirementRequest {
  requirementName?: string;
  description?: string;
  dueDate?: ISODateString;
  status?: RequirementStatus;
  documentId?: UUID;
}

export interface RequirementContract {
  /** GET /requirements */
  list: {
    request: ListRequirementsRequest;
    response: RequirementChecklistItem[];
  };
  /** POST /requirements */
  create: {
    request: { internId?: UUID } & UpsertRequirementRequest;
    response: RequirementChecklistItem;
  };
  /** PUT /requirements/:id */
  update: {
    request: { id: UUID } & UpdateRequirementRequest;
    response: RequirementChecklistItem;
  };
  /** POST /requirements/:id/review — approve/reject submission */
  review: {
    request: {
      id: UUID;
      action: 'approve' | 'reject';
      comments?: string;
    };
    response: RequirementChecklistItem;
  };
}

// ============================================================
// Checkpoint contracts — /api/v1/checkpoints
// ============================================================

/**
 * GET /checkpoints — verified-hour checkpoint progress for an intern.
 * Checkpoint hour targets are policy-driven; targets beyond 250h are
 * UNRESOLVED (Q-008) — the endpoint returns configured targets only.
 */
export interface CheckpointItem {
  /** Verified-hour threshold for this checkpoint. */
  hours: number;
  status: 'pending' | 'in_progress' | 'completed';
  /** Count of unmet requirements_checklist items for this checkpoint. */
  requirementsPending: number;
}

export interface CheckpointStatus {
  /** intern_profiles.id */
  internId: UUID;
  verifiedHours: number;
  /** Next configured checkpoint threshold, if any. */
  nextCheckpointHours?: number;
  checkpoints: CheckpointItem[];
}

export interface CheckpointContract {
  /** GET /checkpoints — checkpoint progress status (intern or supervisor view) */
  status: {
    request: { internId?: UUID };
    response: CheckpointStatus;
  };
}

// ============================================================
// Policy contracts — /api/v1/policies
// ============================================================

export interface ListPoliciesRequest {
  policyType?: Policy['policyType'];
  scope?: Policy['scope'];
  isActive?: boolean;
}

export interface CreatePolicyRequest {
  name: string;
  description?: string;
  policyType: Policy['policyType'];
  scope: Policy['scope'];
  scopeId?: UUID;
  rules: PolicyRules;
  effectiveFrom: ISODateString;
}

export interface UpdatePolicyRequest {
  name?: string;
  description?: string;
  rules?: PolicyRules;
  effectiveFrom?: ISODateString;
  effectiveTo?: ISODateString;
  isActive?: boolean;
}

export interface PolicyContract {
  /** GET /policies */
  list: { request: ListPoliciesRequest; response: Policy[] };
  /** GET /policies/:id */
  getById: { request: { id: UUID }; response: Policy };
  /** POST /policies */
  create: { request: CreatePolicyRequest; response: Policy };
  /** PUT /policies/:id — creates new policy_versions row */
  update: {
    request: { id: UUID } & UpdatePolicyRequest;
    response: Policy;
  };
  /** GET /policies/:id/versions */
  listVersions: {
    request: { id: UUID };
    response: PolicyVersion[];
  };
}

// ============================================================
// Document contracts — /api/v1/documents
// ============================================================

export interface ListDocumentsRequest {
  /** intern_profiles.id */
  internId?: UUID;
  documentType?: DocumentType;
  status?: DocumentStatus;
}

/**
 * Minimal file descriptor for multipart uploads — avoids depending on
 * the DOM `File` type so the package compiles in Node and React Native.
 */
export interface FileUpload {
  name: string;
  type: string;
  size: number;
  uri?: string;
  data?: unknown;
}

export interface UploadDocumentRequest {
  /** intern_profiles.id — defaults to own profile */
  internId?: UUID;
  file: FileUpload;
  documentType: DocumentType;
  title: string;
}

export interface ReviewDocumentRequest {
  action: 'approve' | 'reject';
  comments?: string;
}

export interface DocumentContract {
  /** POST /documents (multipart/form-data) */
  upload: { request: UploadDocumentRequest; response: Document };
  /** GET /documents */
  list: {
    request: ListDocumentsRequest;
    response: PaginatedResponse<Document>;
  };
  /** GET /documents/:id */
  getById: { request: { id: UUID }; response: Document };
  /** POST /documents/:id/review */
  review: {
    request: { id: UUID } & ReviewDocumentRequest;
    response: Document;
  };
  /** GET /documents/:id/download — 302 to signed URL */
  download: {
    request: { id: UUID };
    response: { url: string };
  };
  /** DELETE /documents/:id — soft delete (owner/admin) */
  remove: { request: { id: UUID }; response: void };
}

// ============================================================
// Report contracts — /api/v1/reports
// ============================================================

export interface ReportData {
  headers: string[];
  rows: (string | number)[][];
}

export interface FileDownload {
  url: string;
  filename: string;
  mimeType: string;
}

export interface ReportContract {
  /** GET /reports/dtr */
  dtr: {
    request: ReportFilter;
    response: ReportData | FileDownload;
  };
  /** GET /reports/timesheet */
  timesheet: {
    request: ReportFilter;
    response: ReportData | FileDownload;
  };
  /** GET /reports/daily-attendance */
  dailyAttendance: {
    request: ReportFilter;
    response: ReportData | FileDownload;
  };
  /** GET /reports/hours */
  hours: {
    request: ReportFilter;
    response: HourSummary | ReportData | FileDownload;
  };
  /** GET /reports/batch */
  batch: {
    request: ReportFilter;
    response: ReportData | FileDownload;
  };
  /** GET /reports/pending — unverified attendance report (FR-REP-005) */
  pending: {
    request: ReportFilter;
    response: ReportData | FileDownload;
  };
  /** GET /reports/verification — supervisor verification report (FR-REP-006) */
  verification: {
    request: ReportFilter;
    response: ReportData | FileDownload;
  };
  /** GET /reports/audit — audit/correction history (admin/coordinator) */
  audit: {
    request: ReportFilter;
    response: ReportData | FileDownload;
  };
}

export interface ReportFilter {
  /** intern_profiles.id */
  internId?: UUID;
  batchId?: UUID;
  dateFrom?: ISODateString;
  dateTo?: ISODateString;
  period?: 'daily' | 'weekly' | 'monthly' | 'total';
  format?: ReportFormat;
  supervisorId?: UUID;
}

// ============================================================
// Sync contracts — /api/v1/sync (Android offline)
// ============================================================

export interface SyncEventsRequest {
  events: SyncEvent[];
}

export interface SyncEventsResponse {
  processed: number;
  failed: number;
  results: SyncResult[];
}

export interface SyncStatusResponse {
  pendingCount: number;
  conflictCount: number;
  errorCount: number;
  lastSyncAt?: ISODateString;
  deviceId: string;
}

export interface RegisterDeviceRequest {
  deviceId: string;
  platform: RegisteredDevice['platform'];
  appVersion: string;
  deviceName?: string;
  osVersion?: string;
}

export interface SyncContract {
  /** POST /sync/events */
  syncEvents: {
    request: SyncEventsRequest;
    response: SyncEventsResponse;
  };
  /** GET /sync/status */
  getStatus: { request: void; response: SyncStatusResponse };
  /** POST /sync/devices */
  registerDevice: {
    request: RegisterDeviceRequest;
    response: RegisteredDevice;
  };
  /** GET /sync/devices — own registered devices */
  listDevices: { request: void; response: RegisteredDevice[] };
  /** DELETE /sync/devices/:id — revoke device */
  revokeDevice: {
    request: { id: UUID };
    response: { success: boolean };
  };
}

// ============================================================
// Notifications contracts — /api/v1/notifications (MVP: in-app)
// ============================================================

export interface ListNotificationsRequest {
  unreadOnly?: boolean;
  type?: NotificationType;
  page?: number;
  limit?: number;
}

export interface NotificationContract {
  /** GET /notifications */
  list: {
    request: ListNotificationsRequest;
    response: PaginatedResponse<Notification>;
  };
  /** GET /notifications/unread-count */
  unreadCount: { request: void; response: { count: number } };
  /** POST /notifications/:id/read */
  markRead: {
    request: { id: UUID };
    response: Notification;
  };
  /** POST /notifications/read-all */
  markAllRead: { request: void; response: { success: boolean } };
}

// ============================================================
// Audit contracts — /api/v1/audit-logs (admin only)
// ============================================================

export interface ListAuditLogsRequest {
  userId?: UUID;
  action?: string;
  entityType?: string;
  entityId?: UUID;
  dateFrom?: ISODateString;
  dateTo?: ISODateString;
  page?: number;
  limit?: number;
}

export interface AuditContract {
  /** GET /audit-logs */
  list: {
    request: ListAuditLogsRequest;
    response: PaginatedResponse<AuditLog>;
  };
}

// ============================================================
// Aggregate contract map
// ============================================================

export interface ApiContracts {
  auth: AuthContract;
  userSelf: UserSelfContract;
  users: UserContract;
  organization: OrganizationContract;
  attendance: AttendanceContract;
  activities: ActivityContract;
  evaluations: EvaluationContract;
  requirements: RequirementContract;
  checkpoints: CheckpointContract;
  policies: PolicyContract;
  documents: DocumentContract;
  reports: ReportContract;
  sync: SyncContract;
  notifications: NotificationContract;
  audit: AuditContract;
}
