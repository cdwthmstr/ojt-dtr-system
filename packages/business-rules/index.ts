/**
 * @ojt-dtr/business-rules
 *
 * Shared business logic and validation rules for the OJT DTR System.
 *
 * PRODUCTION READINESS — READ BEFORE USE:
 * Several rules depend on OFFICIAL OJT attendance policies that are
 * still UNRESOLVED (see docs/decisions/open-questions-assumptions.md
 * Q-001..Q-008). This package is a Phase 1 contract stub:
 *
 * - Functions that need an unresolved policy return an explicit
 *   { ok: false, code: 'POLICY_UNRESOLVED' } result instead of
 *   guessing. NO numeric policy defaults (e.g. 8h/day, 40h/week)
 *   are hardcoded anywhere in this package.
 * - Authorization helpers are STRUCTURAL STUBS ONLY. They encode
 *   the intended rule shape but do NOT perform database lookups.
 *   They are marked NON-PRODUCTION and must be implemented against
 *   real assignment data before Phase 4.
 * - Overnight-shift handling is NOT implemented — pending policy
 *   clarification (open question).
 */

import type {
  AttendanceStatus,
  AttendanceRecord,
  User,
  PolicyRules,
  ValidationResult,
  RuleResult,
  HourSummary,
} from '@ojt-dtr/shared-types';

// ============================================================
// Shared helpers
// ============================================================

const MS_PER_HOUR = 1000 * 60 * 60;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Require a numeric policy key. Returns the value or an explicit
 * POLICY_UNRESOLVED error — never invents a default.
 */
function requirePolicyNumber(
  rules: PolicyRules | undefined,
  key: keyof PolicyRules,
): RuleResult<number> {
  const value = rules?.[key];
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return {
      ok: false,
      code: 'POLICY_UNRESOLVED',
      error: `Policy rule '${String(key)}' is not configured. ` +
        'Resolve with official OJT policy before computing.',
    };
  }
  return { ok: true, value };
}

// ============================================================
// Attendance validation — NON-PRODUCTION STUBS
// ============================================================

/**
 * NON-PRODUCTION STUB.
 * Basic sanity checks only. Overnight shifts, policy-based schedule
 * checks, and lateness rules are NOT implemented (unresolved policy).
 */
export function validateTimeIn(timeIn: Date): ValidationResult {
  const now = new Date();
  const maxFutureSkewMs = 5 * 60 * 1000;

  if (timeIn.getTime() > now.getTime() + maxFutureSkewMs) {
    return { valid: false, error: 'Time In cannot be in the future' };
  }
  return { valid: true };
}

/**
 * NON-PRODUCTION STUB.
 * Validates only that timeOut is after timeIn. There is intentionally
 * NO maximum-duration cap — max shift length is an unresolved policy
 * question. Overnight shifts (timeOut on a later work_date) require
 * the unresolved policy decision before implementation.
 */
export function validateTimeOut(timeIn: Date, timeOut: Date): ValidationResult {
  if (timeOut.getTime() <= timeIn.getTime()) {
    return { valid: false, error: 'Time Out must be after Time In' };
  }
  return { valid: true };
}

/**
 * NON-PRODUCTION STUB.
 * Break handling rules (paid/unpaid, deduction method) are UNRESOLVED
 * (Q-002). Only a non-negative sanity check is applied.
 */
export function validateBreakDuration(minutes: number): ValidationResult {
  if (!Number.isFinite(minutes) || minutes < 0) {
    return { valid: false, error: 'Break duration must be a non-negative number' };
  }
  return { valid: true };
}

// ============================================================
// Status transitions
// ============================================================

/**
 * Allowed attendance status transitions.
 * in_progress: active shift (time_in recorded, no time_out yet).
 * draft: incomplete record. pending: awaiting verification.
 * verified/rejected: terminal until correction. corrected: awaiting
 * re-verification.
 */
export function canTransitionTo(
  current: AttendanceStatus,
  next: AttendanceStatus,
): boolean {
  const transitions: Record<AttendanceStatus, AttendanceStatus[]> = {
    in_progress: ['pending', 'draft'],
    draft: ['pending', 'in_progress'],
    pending: ['verified', 'rejected', 'corrected'],
    verified: ['corrected'],
    rejected: ['corrected'],
    corrected: ['pending'],
  };
  return transitions[current]?.includes(next) ?? false;
}

// ============================================================
// Hour calculations
// ============================================================

/** Raw interval hours. Policy-free — always computable. */
export function calculateRawHours(timeIn: Date, timeOut: Date): number {
  return round2((timeOut.getTime() - timeIn.getTime()) / MS_PER_HOUR);
}

/** Net hours = raw - break. Policy-free arithmetic. */
export function calculateNetHours(rawHours: number, breakMinutes: number): number {
  return round2(Math.max(0, rawHours - breakMinutes / 60));
}

/**
 * Regular vs overtime split. REQUIRES policy.dailyLimitHours (or
 * overtimeThresholdHours) — unresolved per Q-001/Q-005. Returns
 * POLICY_UNRESOLVED when the policy is absent. NEVER defaults to 8.
 */
export function calculateRegularOvertimeSplit(
  netHours: number,
  policy: PolicyRules | undefined,
): RuleResult<{ regularHours: number; overtimeHours: number }> {
  const threshold =
    policy?.overtimeThresholdHours ?? policy?.dailyLimitHours;

  if (typeof threshold !== 'number' || Number.isNaN(threshold)) {
    return {
      ok: false,
      code: 'POLICY_UNRESOLVED',
      error:
        'No regular/overtime threshold configured. ' +
        'dailyLimitHours or overtimeThresholdHours required (Q-001/Q-005 unresolved).',
    };
  }

  return {
    ok: true,
    value: {
      regularHours: round2(Math.min(netHours, threshold)),
      overtimeHours: round2(Math.max(0, netHours - threshold)),
    },
  };
}

/**
 * @deprecated Use calculateRegularOvertimeSplit — kept for API
 * stability of the stub. Requires configured policy; no defaults.
 */
export function calculateRegularHours(
  netHours: number,
  policy: PolicyRules | undefined,
): RuleResult<number> {
  const split = calculateRegularOvertimeSplit(netHours, policy);
  return split.ok
    ? { ok: true, value: split.value.regularHours }
    : split;
}

/**
 * @deprecated Use calculateRegularOvertimeSplit — kept for API
 * stability of the stub. Requires configured policy; no defaults.
 */
export function calculateOvertimeHours(
  netHours: number,
  policy: PolicyRules | undefined,
): RuleResult<number> {
  const split = calculateRegularOvertimeSplit(netHours, policy);
  return split.ok
    ? { ok: true, value: split.value.overtimeHours }
    : split;
}

/**
 * Lateness evaluation. The deduction formula is UNRESOLVED (Q-003)
 * — only two data points exist in orientation material and they are
 * unverified. Always returns POLICY_UNRESOLVED until policy.lateness
 * rules are officially configured.
 */
export function evaluateLateness(
  _lateMinutes: number,
  _policy: PolicyRules | undefined,
): RuleResult<number> {
  return {
    ok: false,
    code: 'POLICY_UNRESOLVED',
    error:
      'Lateness deduction formula is unverified (Q-003). ' +
      'Do not compute deductions until official policy is configured.',
  };
}

/** Sum verified-hour ledger-style values into a summary. */
export function summarizeHours(
  records: Pick<
    AttendanceRecord,
    'netHours' | 'regularHours' | 'overtimeHours' | 'verifiedHours' | 'status'
  >[],
  period: string,
): HourSummary {
  const summary: HourSummary = {
    totalHours: 0,
    regularHours: 0,
    overtimeHours: 0,
    pendingHours: 0,
    verifiedHours: 0,
    shiftsCount: records.length,
    period,
  };

  for (const r of records) {
    const net = r.netHours ?? 0;
    summary.totalHours = round2(summary.totalHours + net);
    summary.regularHours = round2(summary.regularHours + (r.regularHours ?? 0));
    summary.overtimeHours = round2(summary.overtimeHours + (r.overtimeHours ?? 0));
    summary.verifiedHours = round2(summary.verifiedHours + (r.verifiedHours ?? 0));
    if (r.status === 'pending' || r.status === 'corrected' || r.status === 'in_progress') {
      summary.pendingHours = round2(summary.pendingHours + net);
    }
  }
  return summary;
}

// ============================================================
// Permission rules — NON-PRODUCTION STRUCTURAL STUBS
// ============================================================

/**
 * NON-PRODUCTION STUB — FAIL CLOSED.
 * `record.internId` is intern_profiles.id, NOT users.id — resolving
 * the intern's userId requires a profile lookup that this stub
 * cannot perform. Pass `internUserId` explicitly until the real
 * implementation joins intern_profiles.
 *
 * Returns RuleResult so unresolved authorization questions surface
 * as POLICY_UNRESOLVED instead of silently allowing or denying.
 */
export function canVerifyAttendance(
  user: User,
  record: AttendanceRecord,
  internUserId: string,
): RuleResult<boolean> {
  // No self-verification — universal rule (DTR §4). Hard deny.
  if (internUserId === user.id) {
    return { ok: true, value: false };
  }

  const roles = user.roles ?? [];

  // Admin: org-wide verification is accepted scope.
  if (roles.includes('admin')) {
    return { ok: true, value: true };
  }

  // Coordinator verification authority is UNRESOLVED (Q-201).
  // FAIL CLOSED: do not authorize; report the unresolved policy
  // instead of guessing allow/deny.
  if (roles.includes('coordinator')) {
    return {
      ok: false,
      code: 'POLICY_UNRESOLVED',
      error:
        'Coordinator attendance-verification scope is unresolved ' +
        '(Q-201). Denied until officially confirmed.',
    };
  }

  // Supervisor: must be assigned — requires DB lookup (stub,
  // fail-closed via isAssignedSupervisorStub).
  if (roles.includes('supervisor')) {
    return {
      ok: true,
      value: isAssignedSupervisorStub(user.id, record.internId),
    };
  }

  // Interns and unknown roles: deny.
  return { ok: true, value: false };
}

/**
 * NON-PRODUCTION STUB — always returns false (fail-closed).
 * Real implementation must check supervisor_assignments for an
 * active assignment matching (supervisor userId, internId).
 */
export function isAssignedSupervisorStub(
  _supervisorUserId: string,
  _internProfileId: string,
): boolean {
  // TODO(Phase 4): query supervisor_assignments where ended_at IS NULL.
  return false;
}

/**
 * NON-PRODUCTION STUB — FAIL CLOSED.
 * Whether the user may edit a record directly (never when verified).
 * Verified records are immutable — corrections go through
 * attendance_adjustments workflow only.
 *
 * `actorInternProfileId` is the actor's intern_profiles.id (when the
 * actor is an intern). Ownership and supervisor/coordinator scope
 * require DB lookups this stub cannot perform; unresolved cases
 * return POLICY_UNRESOLVED rather than guessing.
 */
export function canEditAttendanceDirectly(
  user: User,
  record: AttendanceRecord,
  actorInternProfileId?: string,
): RuleResult<boolean> {
  // Verified records are immutable — resolved rule, hard deny.
  if (record.status === 'verified') {
    return { ok: true, value: false };
  }

  const roles = user.roles ?? [];

  // Admin: org-wide edit scope is accepted.
  if (roles.includes('admin')) {
    return { ok: true, value: true };
  }

  // Owner edit: actor's intern profile matches the record's intern.
  if (actorInternProfileId && actorInternProfileId === record.internId) {
    return { ok: true, value: true };
  }

  // Coordinator edit scope is UNRESOLVED (Q-201 family) — fail closed.
  if (roles.includes('coordinator')) {
    return {
      ok: false,
      code: 'POLICY_UNRESOLVED',
      error:
        'Coordinator attendance-edit scope is unresolved (Q-201). ' +
        'Denied until officially confirmed.',
    };
  }

  // Supervisor: must be assigned — stub fails closed.
  if (roles.includes('supervisor')) {
    return {
      ok: true,
      value: isAssignedSupervisorStub(user.id, record.internId),
    };
  }

  return { ok: true, value: false };
}
