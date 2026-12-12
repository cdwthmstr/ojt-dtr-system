/**
 * @ojt-dtr/shared-types
 *
 * Single source of truth for entity and contract types shared across
 * the web app, Android app, and backend.
 *
 * NAMING CONVENTION (approved Phase 1.1):
 * - Database columns:        snake_case  (see docs/database/erd-data-dictionary.md)
 * - API JSON wire fields:    snake_case  (see docs/api/rest-api-contract.md)
 * - Internal TypeScript:     camelCase   (this package)
 *
 * A serialization layer in each client/backend maps snake_case wire
 * fields to these camelCase domain types. Do not use these types as
 * raw JSON.parse() output without passing through that mapping.
 */

// ============================================================
// Common primitives
// ============================================================

/** UUID string (PostgreSQL uuid / gen_random_uuid()). */
export type UUID = string;

/** ISO 8601 date without time: 'YYYY-MM-DD'. */
export type ISODateString = string;

/** ISO 8601 timestamp with timezone: '2026-12-12T08:00:00.000Z'. */
export type ISODateTimeString = string;

/** Generic validation result used by business-rules and validators. */
export interface ValidationResult {
  valid: boolean;
  error?: string;
  code?: string;
}

/** Generic result for operations that may be blocked by unresolved policy. */
export type RuleResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string; code: 'POLICY_UNRESOLVED' | 'INVALID_INPUT' };

// ============================================================
// Roles & Users
// ============================================================

export type RoleName = 'admin' | 'coordinator' | 'supervisor' | 'intern';

/**
 * Permission map stored in roles.permissions (JSONB).
 * Keys are module names; values are allowed action strings.
 * Example: { "attendance": ["read", "verify"], "users": ["read"] }
 */
export type RolePermissions = Record<string, string[]>;

/** roles table — a named role with a permission set. */
export interface Role {
  id: UUID;
  name: RoleName;
  description?: string;
  permissions: RolePermissions;
  isSystem: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

/** users table. */
export interface User {
  id: UUID;
  email: string;
  /** E.164 phone number. Optional. */
  phone?: string;
  /** Argon2id hash. SERVER-SIDE ONLY — never expose via API. */
  passwordHash?: string;
  firstName: string;
  lastName: string;
  googleId?: string;
  avatarUrl?: string;
  isActive: boolean;
  emailVerified: boolean;
  /** Denormalized role names for the API/JWT — authoritative
   *  assignments live in user_roles. */
  roles: RoleName[];
  /** Failed password-login counter for lockout policy. */
  failedAttempts: number;
  /** Account locked until this timestamp (null = not locked). */
  lockedUntil?: ISODateTimeString;
  lastLoginAt?: ISODateTimeString;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
  deletedAt?: ISODateTimeString;
}

/** user_roles table — assignment of a role to a user. */
export interface UserRoleAssignment {
  id: UUID;
  userId: UUID;
  roleId: UUID;
  assignedBy?: UUID;
  assignedAt: ISODateTimeString;
  expiresAt?: ISODateTimeString;
}

/**
 * sessions table — one row per refresh-token session.
 * `token` stores the refresh token (or its jti) for revocation.
 */
export interface Session {
  id: UUID;
  userId: UUID;
  token: string;
  deviceInfo?: DeviceInfo;
  ipAddress?: string;
  userAgent?: string;
  expiresAt: ISODateTimeString;
  createdAt: ISODateTimeString;
  lastActivityAt: ISODateTimeString;
}

// ============================================================
// Organization structure
// ============================================================

/** organizations table — single-org deployment (MPDO Angat). */
export interface Organization {
  id: UUID;
  name: string;
  code: string;
  description?: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  isActive: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export interface Department {
  id: UUID;
  organizationId: UUID;
  name: string;
  code: string;
  description?: string;
  headUserId?: UUID;
  isActive: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export interface InternshipSite {
  id: UUID;
  organizationId: UUID;
  name: string;
  code: string;
  address?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  isActive: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export interface Batch {
  id: UUID;
  organizationId: UUID;
  name: string;
  code: string;
  startDate: ISODateString;
  endDate?: ISODateString;
  totalHoursRequired?: number;
  isActive: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

/** batch_coordinators table — coordinator assignment to a batch. */
export interface BatchCoordinator {
  id: UUID;
  batchId: UUID;
  /** users.id of the coordinator. */
  coordinatorId: UUID;
  assignedBy?: UUID;
  assignedAt: ISODateTimeString;
  endedAt?: ISODateTimeString;
}

export type InternStatus = 'active' | 'completed' | 'withdrawn';

/**
 * intern_profiles table — OJT-specific profile for a user with the
 * 'intern' role. intern_profiles.id is the canonical "intern id"
 * referenced by attendance, documents, activities, and evaluations.
 * It is NOT users.id.
 */
export interface InternProfile {
  id: UUID;
  userId: UUID;
  studentId: string;
  departmentId?: UUID;
  batchId?: UUID;
  siteId?: UUID;
  /** users.id of the currently assigned supervisor (denormalized;
   *  authoritative history lives in supervisor_assignments). */
  supervisorId?: UUID;
  startDate?: ISODateString;
  endDate?: ISODateString;
  status: InternStatus;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export interface SupervisorProfile {
  id: UUID;
  userId: UUID;
  employeeId?: string;
  departmentId?: UUID;
  siteId?: UUID;
  isActive: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

export interface CoordinatorProfile {
  id: UUID;
  userId: UUID;
  employeeId?: string;
  departmentId?: UUID;
  isActive: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

/**
 * supervisor_assignments table — history of supervisor↔intern
 * assignments. intern_profiles.supervisor_id mirrors the currently
 * active assignment for fast lookups.
 */
export interface SupervisorAssignment {
  id: UUID;
  /** intern_profiles.id */
  internId: UUID;
  /** users.id of supervisor */
  supervisorId: UUID;
  siteId?: UUID;
  assignedBy?: UUID;
  assignedAt: ISODateTimeString;
  endedAt?: ISODateTimeString;
  endReason?: string;
}

// ============================================================
// Attendance & DTR
// ============================================================

/**
 * attendance_records.status — server-side verification lifecycle.
 *
 * - in_progress:      time_in recorded, shift still open (active)
 * - draft:            record created but incomplete (no time_out yet,
 *                     e.g. manual draft)
 * - pending:          time_out recorded, awaiting supervisor verification
 * - verified:         approved by supervisor — immutable
 * - rejected:         rejected by supervisor — correction path only
 * - corrected:        adjustment applied, awaiting re-verification
 *
 * NOTE: client-side sync states (pending/processing/synced/conflict/
 * error) are a SEPARATE concept — see ClientSyncStatus. Sync success
 * never implies verification.
 */
export type AttendanceStatus =
  | 'in_progress'
  | 'draft'
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'corrected';

export type EventType =
  | 'time_in'
  | 'time_out'
  | 'break_start'
  | 'break_end'
  | 'note';

export type AdjustmentType = 'correction' | 'manual_entry' | 'void';
export type AdjustmentStatus = 'pending' | 'approved' | 'rejected';
export type VerificationType = 'approve' | 'reject' | 'request_clarification';
export type LedgerEntryType =
  | 'regular'
  | 'overtime'
  | 'adjustment'
  | 'correction'
  | 'reversal';

/**
 * attendance_records table — ONE ROW PER SHIFT.
 * Multiple shifts per intern per work_date are allowed; overlapping
 * time ranges for the same intern are forbidden (enforced by
 * exclusion constraint / application check — see ERD doc).
 *
 * All timestamps are TIMESTAMPTZ (UTC storage). workDate is the
 * organization-local calendar date the shift belongs to, resolved
 * from the org timezone at write time.
 */
export interface AttendanceRecord {
  id: UUID;
  /** intern_profiles.id — NOT users.id. */
  internId: UUID;
  /** Organization-local work date ('YYYY-MM-DD'). */
  workDate: ISODateString;
  timeIn?: ISODateTimeString;
  timeOut?: ISODateTimeString;
  breakMinutes: number;
  breakStart?: ISODateTimeString;
  breakEnd?: ISODateTimeString;
  notes?: string;
  status: AttendanceStatus;
  /** Calculated values — derived from events + policy, never user-editable. */
  rawHours?: number;
  netHours?: number;
  regularHours?: number;
  overtimeHours?: number;
  verifiedHours?: number;
  /** policy_versions.id used for calculation — audit requirement. */
  policyVersionId?: UUID;
  verifiedBy?: UUID;
  verifiedAt?: ISODateTimeString;
  rejectionReason?: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
  deletedAt?: ISODateTimeString;
}

/** attendance_events table — immutable event log per record. */
export interface AttendanceEvent {
  id: UUID;
  attendanceRecordId: UUID;
  eventType: EventType;
  eventTimestamp: ISODateTimeString;
  deviceTimestamp?: ISODateTimeString;
  serverTimestamp: ISODateTimeString;
  /** Client-generated idempotency key. */
  clientEventId?: string;
  payload?: Record<string, unknown>;
  createdBy: UUID;
  createdAt: ISODateTimeString;
}

/** attendance_adjustments table — correction/manual-entry audit trail. */
export interface AttendanceAdjustment {
  id: UUID;
  attendanceRecordId: UUID;
  adjustmentType: AdjustmentType;
  reason: string;
  originalValues: Record<string, unknown>;
  newValues: Record<string, unknown>;
  requestedBy: UUID;
  requestedAt: ISODateTimeString;
  reviewedBy?: UUID;
  reviewedAt?: ISODateTimeString;
  status: AdjustmentStatus;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

/** attendance_verifications table — append-only verification history. */
export interface AttendanceVerification {
  id: UUID;
  attendanceRecordId: UUID;
  verifierId: UUID;
  verificationType: VerificationType;
  comments?: string;
  verifiedAt: ISODateTimeString;
  createdAt: ISODateTimeString;
}

/** hour_ledger table — verified-hour entries; corrections via reversals. */
export interface HourLedgerEntry {
  id: UUID;
  /** intern_profiles.id */
  internId: UUID;
  attendanceRecordId?: UUID;
  entryType: LedgerEntryType;
  hours: number;
  description?: string;
  policyVersionId?: UUID;
  createdBy: UUID;
  createdAt: ISODateTimeString;
  reversedAt?: ISODateTimeString;
  reversedBy?: UUID;
}

// ============================================================
// Policies & configuration
// ============================================================

export type PolicyType =
  | 'attendance'
  | 'overtime'
  | 'lateness'
  | 'break'
  | 'schedule'
  | 'holiday'
  | 'verification'
  | 'hour_target'
  | 'checkpoint'
  | 'other';

export type PolicyScope = 'organization' | 'batch' | 'site' | 'intern';

export interface Policy {
  id: UUID;
  name: string;
  description?: string;
  policyType: PolicyType;
  scope: PolicyScope;
  /** Polymorphic reference — target table depends on `scope`.
   *  No FK enforcement; validated at application layer. */
  scopeId?: UUID;
  isActive: boolean;
  createdBy: UUID;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

/**
 * Policy rule keys are ALL optional and policy-driven.
 * IMPORTANT: No defaults are assumed — unresolved OJT policies must
 * NOT be hardcoded. Functions consuming these rules must return an
 * explicit POLICY_UNRESOLVED error when a required key is absent.
 * See docs/decisions/open-questions-assumptions.md Q-001..Q-008.
 */
export interface PolicyRules {
  /** Regular-hours threshold per workday (net or presence — UNRESOLVED Q-001). */
  dailyLimitHours?: number;
  /** Maximum allowed daily hours, if capped by policy. */
  maxDailyHours?: number;
  /** Maximum allowed weekly hours, if capped by policy. */
  maxWeeklyHours?: number;
  /** Allowed workdays as ISO weekday numbers (1=Mon..7=Sun). */
  allowedWorkdays?: number[];
  /** Break deduction in minutes per shift. */
  breakDeductionMinutes?: number;
  /** Hours threshold above which overtime classification applies. */
  overtimeThresholdHours?: number;
  /** Lateness deduction rules — formula UNRESOLVED Q-003. */
  latenessDeduction?: Record<string, string>;
  weekendPolicy?: 'no_work' | 'allowed_with_approval';
  holidayPolicy?: 'no_work' | 'allowed_with_approval';
}

export interface PolicyVersion {
  id: UUID;
  policyId: UUID;
  versionNumber: number;
  rules: PolicyRules;
  effectiveFrom: ISODateString;
  effectiveTo?: ISODateString;
  createdBy: UUID;
  createdAt: ISODateTimeString;
  approvedBy?: UUID;
  approvedAt?: ISODateTimeString;
}

// ============================================================
// Documents & requirements
// ============================================================

export type DocumentType =
  | 'resume'
  | 'cover_letter'
  | 'endorsement_letter'
  | 'certificate_of_acceptance'
  | 'parent_consent'
  | 'waiver_form'
  | 'moa_mou'
  | 'dtr'
  | 'attendance_sheet'
  | 'activity_report'
  | 'evaluation'
  | 'practicum_report'
  | 'certificate_of_completion'
  | 'integration_report'
  | 'exit_poll'
  | 'other';

export type DocumentStatus = 'pending' | 'approved' | 'rejected';

export interface Document {
  id: UUID;
  /** intern_profiles.id */
  internId: UUID;
  documentType: DocumentType;
  title: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  status: DocumentStatus;
  submittedAt: ISODateTimeString;
  reviewedBy?: UUID;
  reviewedAt?: ISODateTimeString;
  rejectionReason?: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
  deletedAt?: ISODateTimeString;
}

export type RequirementType = 'pre_ojt' | 'during_ojt' | 'post_ojt' | 'checkpoint';
export type RequirementStatus = 'pending' | 'submitted' | 'approved' | 'rejected';

/** requirements_checklist table. */
export interface RequirementChecklistItem {
  id: UUID;
  /** intern_profiles.id */
  internId: UUID;
  requirementType: RequirementType;
  requirementName: string;
  description?: string;
  dueDate?: ISODateString;
  status: RequirementStatus;
  /** documents.id of the submitted file, if any. */
  documentId?: UUID;
  completedAt?: ISODateTimeString;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

// ============================================================
// Activities & evaluations
// ============================================================

/** daily_activities table — intern work activity log. */
export interface DailyActivity {
  id: UUID;
  /** intern_profiles.id */
  internId: UUID;
  /** Activity date ('YYYY-MM-DD', org-local). */
  date: ISODateString;
  description: string;
  hoursSpent?: number;
  supervisorNotes?: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

/**
 * performance_evaluations table.
 *
 * Score semantics UNRESOLVED (see open-questions Q-008 / cheatsheet
 * rating scale): the official score range and rating conversion are
 * pending adviser confirmation. `knowledgeScore`, `skillsScore`, and
 * `overallScore` store the RAW submitted values as DECIMAL — they are
 * NOT constrained to a 1–5 scale. The optional `*Rating` fields hold
 * the converted 1–5 rating ONLY after the official conversion rule is
 * confirmed; until then they remain null.
 */
export interface PerformanceEvaluation {
  id: UUID;
  /** intern_profiles.id */
  internId: UUID;
  /** users.id of evaluating supervisor */
  supervisorId: UUID;
  /** e.g. '250_hours', '500_hours', 'final'. */
  evaluationPeriod: string;
  /** Raw score as submitted — scale TBD by official policy. */
  knowledgeScore?: number;
  skillsScore?: number;
  overallScore?: number;
  /** Converted 1–5 ratings — NULL until official scale confirmed. */
  knowledgeRating?: number;
  skillsRating?: number;
  overallRating?: number;
  comments?: string;
  evaluatedAt: ISODateTimeString;
  createdAt: ISODateTimeString;
}

// ============================================================
// Notifications (MVP: in-app only; push is a future enhancement)
// ============================================================

export type NotificationType =
  | 'verification'
  | 'rejection'
  | 'correction'
  | 'adjustment_review'
  | 'document_review'
  | 'requirement_deadline'
  | 'checkpoint'
  | 'sync_alert'
  | 'system';

/** MVP scope: 'in_app' only. 'push'/'email' reserved for future. */
export type NotificationChannel = 'in_app' | 'push' | 'email';

export interface Notification {
  id: UUID;
  /** Recipient users.id */
  userId: UUID;
  type: NotificationType;
  title: string;
  body?: string;
  /** Optional deep-link target, e.g. 'attendance_record', 'document'. */
  entityType?: string;
  entityId?: UUID;
  channel: NotificationChannel;
  isRead: boolean;
  readAt?: ISODateTimeString;
  createdAt: ISODateTimeString;
}

// ============================================================
// Audit
// ============================================================

export interface AuditLog {
  id: UUID;
  /** Acting users.id (null for system actions). */
  userId?: UUID;
  action: string;
  entityType: string;
  entityId?: UUID;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: ISODateTimeString;
}

// ============================================================
// Sync & devices
// ============================================================

/**
 * Client-side sync status (local SQLite sync_status column).
 * This is the OFFLINE QUEUE state only — it says nothing about
 * server-side verification.
 */
export type ClientSyncStatus =
  | 'pending'      // saved locally, awaiting upload
  | 'processing'   // currently being sent
  | 'synced'       // acknowledged by server
  | 'conflict'     // server flagged a conflict — needs resolution
  | 'error'        // failed, will retry
  | 'archived';    // conflict/error retained for audit, no longer active

/**
 * Server-side ingestion status (sync_metadata.sync_status).
 * Set when the server receives/processes a client event.
 */
export type SyncMetadataStatus = 'pending' | 'synced' | 'conflict' | 'error';

/** One queued attendance event uploaded by a client. */
export interface SyncEvent {
  clientEventId: string;
  eventType: EventType;
  /** Device-reported event time (ISO 8601). */
  eventTimestamp: ISODateTimeString;
  /** Device clock timestamp — never sole proof of time. */
  deviceTimestamp: ISODateTimeString;
  deviceId?: string;
  payload: Record<string, unknown>;
}

export type SyncResultStatus = 'synced' | 'duplicate' | 'conflict' | 'error';

export interface SyncResult {
  clientEventId: string;
  status: SyncResultStatus;
  serverEventId?: UUID;
  serverTimestamp?: ISODateTimeString;
  error?: string;
  conflictData?: Record<string, unknown>;
}

/** sync_metadata table — server record of every ingested client event. */
export interface SyncMetadata {
  id: UUID;
  /** Idempotency key — UNIQUE. */
  clientEventId: string;
  serverEventId?: UUID;
  deviceId: string;
  userId: UUID;
  syncStatus: SyncMetadataStatus;
  deviceTimestamp: ISODateTimeString;
  serverTimestamp?: ISODateTimeString;
  payload: Record<string, unknown>;
  errorMessage?: string;
  retryCount: number;
  createdAt: ISODateTimeString;
  syncedAt?: ISODateTimeString;
}

/** registered_devices table. */
export interface RegisteredDevice {
  id: UUID;
  userId: UUID;
  /** Client-generated stable device identifier — UNIQUE. */
  deviceId: string;
  platform: 'android' | 'ios' | 'web';
  appVersion: string;
  deviceName?: string;
  osVersion?: string;
  lastSyncAt?: ISODateTimeString;
  isActive: boolean;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}

// ============================================================
// Authentication
// ============================================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  /** Access-token lifetime in seconds. */
  expiresIn: number;
}

export interface DeviceInfo {
  platform: 'android' | 'ios' | 'web';
  deviceId: string;
  appVersion: string;
  deviceName?: string;
  osVersion?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  deviceInfo?: DeviceInfo;
}

export interface GoogleLoginRequest {
  idToken: string;
  deviceInfo?: DeviceInfo;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  /** New refresh token when rotation is enforced. */
  refreshToken?: string;
  expiresIn: number;
}

export interface LinkGoogleRequest {
  idToken: string;
}

export interface UnlinkGoogleRequest {
  /** Required to confirm unlink — account must keep a credential. */
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface AcceptInvitationRequest {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

/**
 * Single-use, hashed token records. Raw tokens are emailed/shown once;
 * only a SHA-256 hash is persisted. All expire and are single-use.
 */
export interface PasswordResetToken {
  id: UUID;
  userId: UUID;
  tokenHash: string;
  expiresAt: ISODateTimeString;
  usedAt?: ISODateTimeString;
  createdAt: ISODateTimeString;
}

export interface EmailVerificationToken {
  id: UUID;
  userId: UUID;
  tokenHash: string;
  expiresAt: ISODateTimeString;
  usedAt?: ISODateTimeString;
  createdAt: ISODateTimeString;
}

export interface InvitationToken {
  id: UUID;
  email: string;
  tokenHash: string;
  /** Intended role name for the invited account. */
  roleName?: RoleName;
  invitedBy?: UUID;
  expiresAt: ISODateTimeString;
  usedAt?: ISODateTimeString;
  acceptedAt?: ISODateTimeString;
  createdAt: ISODateTimeString;
}

// ============================================================
// API response envelopes & reporting
// ============================================================

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiError;
  meta?: PaginationMeta;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

export type ReportType =
  | 'dtr'
  | 'timesheet'
  | 'daily_attendance'
  | 'hours_summary'
  | 'batch_summary'
  | 'pending_verification'
  | 'verification_report'
  | 'audit_trail'
  | 'checkpoint';

export type ReportFormat = 'pdf' | 'csv' | 'json';

export interface ReportRequest {
  reportType: ReportType;
  format: ReportFormat;
  /** intern_profiles.id */
  internId?: UUID;
  batchId?: UUID;
  dateFrom?: ISODateString;
  dateTo?: ISODateString;
  period?: 'daily' | 'weekly' | 'monthly' | 'total';
}

export interface HourSummary {
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  pendingHours: number;
  verifiedHours: number;
  shiftsCount: number;
  period: string;
}

// ============================================================
// API-facing summary shapes (nested in responses)
// ============================================================

/** Compact user representation embedded in list responses. */
export interface UserSummary {
  id: UUID;
  email: string;
  firstName: string;
  lastName: string;
  roles: RoleName[];
  isActive: boolean;
}

/** Compact intern representation embedded in attendance responses. */
export interface InternSummary {
  /** intern_profiles.id */
  id: UUID;
  /** users.id */
  userId: UUID;
  studentId: string;
  fullName?: string;
}
