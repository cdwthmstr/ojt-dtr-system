# Entity-Relationship Diagram (ERD) & Data Dictionary

> **Document Status:** Phase 1.1.1 — Corrected after Final Review
> **Source:** DTR System §9, Developer Handoff §2
> **Last Updated:** 2026-12-12
> **Database:** PostgreSQL
> **ORM:** Prisma (recommended)

## 0. Naming & Type Conventions

- **Column names:** `snake_case` (this document is canonical for the database layer).
- **All datetime columns:** `TIMESTAMPTZ` — stored in UTC, rendered in organization-local time. Organization timezone is assumed `Asia/Manila` pending confirmation (see open-questions A-206).
- **Work dates:** attendance uses a separate `work_date` (`DATE`, org-local calendar date) alongside `TIMESTAMPTZ` event times, so overnight shifts are representable.
- **Wire/TS mapping:** API JSON uses `snake_case`; internal TypeScript uses `camelCase` (see `packages/shared-types`). A serialization layer owns the mapping — see `docs/api/rest-api-contract.md` §1.6.
- **`intern_id` semantics:** everywhere `intern_id` appears it references `intern_profiles.id`, NOT `users.id`. The intern's login identity is `intern_profiles.user_id`.

---

## 1. ERD Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CORE ENTITIES                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │    users     │────▶│ user_roles   │────▶│    roles     │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│        │                    │                    │                        │
│        │                    │                    │                        │
│        ▼                    ▼                    ▼                        │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │   interns    │     │ supervisors  │     │ coordinators │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│        │                    │                    │                        │
│        │                    │                    │                        │
│        ▼                    ▼                    ▼                        │
│  ┌──────────────────────────────────────────────────────────────┐        │
│  │                    attendance_records                         │        │
│  │  (Time In/Out, Break, Status, Verification)                   │        │
│  └──────────────────────────────────────────────────────────────┘        │
│        │                    │                    │                        │
│        ▼                    ▼                    ▼                        │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │attendance_   │     │attendance_   │     │  hour_ledger │               │
│  │   events     │     │adjustments   │     │              │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                           ORGANIZATION ENTITIES                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │ organization │────▶│ departments  │────▶│    sites     │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│        │                    │                    │                        │
│        │                    │                    │                        │
│        ▼                    ▼                    ▼                        │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │   batches    │     │  assignments │     │   policies   │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│        │                    │                    │                        │
│        ▼                    ▼                    ▼                        │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │batch_coordin-│     │supervisor_   │     │policy_       │               │
│  │   ators      │     │assignments   │     │versions      │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                         SUPPORTING ENTITIES                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │  documents   │     │    audit     │     │    sync      │               │
│  │              │     │    logs      │     │   metadata   │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│                                                                             │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │   devices    │     │   sessions   │     │  activities  │               │
│  │              │     │              │     │              │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│                                                                             │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐               │
│  │ notifications│     │   tokens     │     │ evaluations  │               │
│  │  (in-app)    │     │ (pw/email/   │     │              │               │
│  │              │     │  invite)     │     │              │               │
│  └──────────────┘     └──────────────┘     └──────────────┘               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Tables - Detailed Schema

### 2.1 Users & Authentication

#### `users`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK, DEFAULT gen_random_uuid() | Unique user identifier |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | User email address |
| `phone` | VARCHAR(50) | NULL | Contact phone (E.164 preferred) |
| `password_hash` | VARCHAR(255) | NULL | Argon2id hash (NULL for Google-only) |
| `first_name` | VARCHAR(100) | NOT NULL | User's first name |
| `last_name` | VARCHAR(100) | NOT NULL | User's last name |
| `google_id` | VARCHAR(255) | UNIQUE, NULL | Google OAuth subject ID |
| `avatar_url` | TEXT | NULL | Profile picture URL |
| `is_active` | BOOLEAN | DEFAULT true | Account status |
| `email_verified` | BOOLEAN | DEFAULT false | Email verification status |
| `failed_attempts` | INTEGER | DEFAULT 0 | Consecutive failed password logins |
| `locked_until` | TIMESTAMPTZ | NULL | Account locked until this time (NULL = not locked) |
| `last_login_at` | TIMESTAMPTZ | NULL | Last login timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |
| `deleted_at` | TIMESTAMPTZ | NULL | Soft delete timestamp |

**Indexes:**
- `idx_users_email` ON `email`
- `idx_users_google_id` ON `google_id`
- `idx_users_is_active` ON `is_active`

---

#### `roles`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Role identifier |
| `name` | VARCHAR(50) | UNIQUE, NOT NULL | Role name (admin, coordinator, supervisor, intern) |
| `description` | TEXT | NULL | Role description |
| `permissions` | JSONB | NOT NULL | Array of permission strings |
| `is_system` | BOOLEAN | DEFAULT false | System-defined role |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

**Permissions JSONB Structure:**
```json
{
  "attendance": ["read", "create", "update", "verify", "reject", "correct"],
  "users": ["read", "create", "update", "delete"],
  "policies": ["read", "create", "update"],
  "documents": ["read", "upload", "approve", "reject"],
  "reports": ["read", "export"],
  "admin": ["system", "backup"]
}
```

---

#### `user_roles`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Assignment identifier |
| `user_id` | UUID | FK → users.id, NOT NULL | User reference |
| `role_id` | UUID | FK → roles.id, NOT NULL | Role reference |
| `assigned_by` | UUID | FK → users.id, NULL | Who assigned this role |
| `assigned_at` | TIMESTAMPTZ | DEFAULT NOW() | Assignment timestamp |
| `expires_at` | TIMESTAMPTZ | NULL | Role expiration (optional) |

**Constraints:**
- UNIQUE(`user_id`, `role_id`)

---

#### `sessions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Session identifier |
| `user_id` | UUID | FK → users.id, NOT NULL | User reference |
| `token` | VARCHAR(255) | UNIQUE, NOT NULL | Session token (JWT or opaque) |
| `device_info` | JSONB | NULL | Device metadata |
| `ip_address` | INET | NULL | Client IP |
| `user_agent` | TEXT | NULL | Browser/client info |
| `expires_at` | TIMESTAMPTZ | NOT NULL | Session expiration |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Session creation |
| `last_activity_at` | TIMESTAMPTZ | DEFAULT NOW() | Last activity |

**Indexes:**
- `idx_sessions_token` ON `token`
- `idx_sessions_user_id` ON `user_id`
- `idx_sessions_expires_at` ON `expires_at`

---

### 2.2 Organization Structure

#### `organizations`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Organization identifier |
| `name` | VARCHAR(255) | NOT NULL | Organization name (MPDO Angat) |
| `code` | VARCHAR(50) | UNIQUE, NOT NULL | Short code |
| `description` | TEXT | NULL | Organization description |
| `address` | TEXT | NULL | Physical address |
| `contact_email` | VARCHAR(255) | NULL | Contact email |
| `contact_phone` | VARCHAR(50) | NULL | Contact phone |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

---

#### `departments`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Department identifier |
| `organization_id` | UUID | FK → organizations.id, NOT NULL | Organization reference |
| `name` | VARCHAR(255) | NOT NULL | Department name |
| `code` | VARCHAR(50) | NOT NULL | Department code |
| `description` | TEXT | NULL | Department description |
| `head_user_id` | UUID | FK → users.id, NULL | Department head |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

**Constraints:**
- UNIQUE(`organization_id`, `code`)

---

#### `internship_sites`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Site identifier |
| `organization_id` | UUID | FK → organizations.id, NOT NULL | Organization reference |
| `name` | VARCHAR(255) | NOT NULL | Site/company name |
| `code` | VARCHAR(50) | NOT NULL | Site code |
| `address` | TEXT | NULL | Site address |
| `contact_person` | VARCHAR(255) | NULL | Contact person |
| `contact_email` | VARCHAR(255) | NULL | Contact email |
| `contact_phone` | VARCHAR(50) | NULL | Contact phone |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

---

#### `batches`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Batch identifier |
| `organization_id` | UUID | FK → organizations.id, NOT NULL | Organization reference |
| `name` | VARCHAR(255) | NOT NULL | Batch name (e.g., "2024-2025 Batch A") |
| `code` | VARCHAR(50) | NOT NULL | Batch code |
| `start_date` | DATE | NOT NULL | Batch start date |
| `end_date` | DATE | NULL | Batch end date |
| `total_hours_required` | INTEGER | NULL | Required internship hours (UNRESOLVED Q-008) |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

---

#### `intern_profiles`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Intern profile identifier |
| `user_id` | UUID | FK → users.id, UNIQUE, NOT NULL | User reference |
| `student_id` | VARCHAR(100) | UNIQUE, NOT NULL | School student ID |
| `department_id` | UUID | FK → departments.id, NULL | Department reference |
| `batch_id` | UUID | FK → batches.id, NULL | Batch reference |
| `site_id` | UUID | FK → internship_sites.id, NULL | Internship site |
| `supervisor_id` | UUID | FK → users.id, NULL | Assigned supervisor |
| `start_date` | DATE | NULL | OJT start date |
| `end_date` | DATE | NULL | OJT end date |
| `status` | VARCHAR(50) | DEFAULT 'active' | Status (active, completed, withdrawn) |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

**Indexes:**
- `idx_intern_profiles_user_id` ON `user_id`
- `idx_intern_profiles_batch_id` ON `batch_id`
- `idx_intern_profiles_supervisor_id` ON `supervisor_id`

---

#### `supervisor_profiles`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Supervisor profile identifier |
| `user_id` | UUID | FK → users.id, UNIQUE, NOT NULL | User reference |
| `employee_id` | VARCHAR(100) | UNIQUE, NULL | Employee ID |
| `department_id` | UUID | FK → departments.id, NULL | Department reference |
| `site_id` | UUID | FK → internship_sites.id, NULL | Work site |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

---

#### `coordinator_profiles`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Coordinator profile identifier |
| `user_id` | UUID | FK → users.id, UNIQUE, NOT NULL | User reference |
| `employee_id` | VARCHAR(100) | UNIQUE, NULL | Employee ID |
| `department_id` | UUID | FK → departments.id, NULL | Department reference |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

---

#### `batch_coordinators`

Coordinator-to-batch assignments (FR-ORG-005). A batch may have multiple coordinators; a coordinator may cover multiple batches. History preserved via `ended_at`.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Assignment identifier |
| `batch_id` | UUID | FK → batches.id, NOT NULL | Batch reference |
| `coordinator_id` | UUID | FK → users.id, NOT NULL | users.id of coordinator |
| `assigned_by` | UUID | FK → users.id, NULL | Who assigned |
| `assigned_at` | TIMESTAMPTZ | DEFAULT NOW() | Assignment timestamp |
| `ended_at` | TIMESTAMPTZ | NULL | End of assignment (NULL = active) |

**Constraints:**
- UNIQUE partial index on (`batch_id`, `coordinator_id`) WHERE `ended_at` IS NULL — one active assignment per pair.

**Indexes:**
- `idx_batch_coordinators_batch` ON `batch_id`
- `idx_batch_coordinators_coordinator` ON `coordinator_id`

---

#### `supervisor_assignments`

Supervisor-to-intern assignment history (FR-ORG-004). `intern_profiles.supervisor_id` mirrors the currently active row for fast lookups; this table is the authoritative history.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Assignment identifier |
| `intern_id` | UUID | FK → intern_profiles.id, NOT NULL | intern_profiles.id |
| `supervisor_id` | UUID | FK → users.id, NOT NULL | users.id of supervisor |
| `site_id` | UUID | FK → internship_sites.id, NULL | Site context |
| `assigned_by` | UUID | FK → users.id, NULL | Who assigned |
| `assigned_at` | TIMESTAMPTZ | DEFAULT NOW() | Assignment start |
| `ended_at` | TIMESTAMPTZ | NULL | Assignment end (NULL = active) |
| `end_reason` | TEXT | NULL | Reason for ending |

**Constraints:**
- At most one active assignment per intern enforced at application layer (partial unique index on `intern_id` WHERE `ended_at` IS NULL) — pending Q-206 (multiple supervisors per intern).

**Indexes:**
- `idx_supervisor_assignments_intern` ON `intern_id`
- `idx_supervisor_assignments_supervisor` ON `supervisor_id`
- `idx_supervisor_assignments_active` ON (`intern_id`, `supervisor_id`) WHERE `ended_at` IS NULL

---

### 2.3 Attendance & DTR

#### `attendance_records`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Attendance record identifier — ONE ROW PER SHIFT |
| `intern_id` | UUID | FK → intern_profiles.id, NOT NULL | intern_profiles.id (NOT users.id) |
| `work_date` | DATE | NOT NULL | Organization-local work date the shift belongs to |
| `time_in` | TIMESTAMPTZ | NULL | Time In timestamp (UTC) |
| `time_out` | TIMESTAMPTZ | NULL | Time Out timestamp (UTC) |
| `break_minutes` | INTEGER | DEFAULT 0 | Break duration in minutes |
| `break_start` | TIMESTAMPTZ | NULL | Break start time |
| `break_end` | TIMESTAMPTZ | NULL | Break end time |
| `notes` | TEXT | NULL | Shift notes/tasks |
| `status` | VARCHAR(50) | DEFAULT 'in_progress' | Status (in_progress, draft, pending, verified, rejected, corrected) |
| `raw_hours` | DECIMAL(5,2) | NULL | Calculated raw hours |
| `net_hours` | DECIMAL(5,2) | NULL | Net hours after break |
| `regular_hours` | DECIMAL(5,2) | NULL | Regular hours portion |
| `overtime_hours` | DECIMAL(5,2) | NULL | Overtime hours portion |
| `verified_hours` | DECIMAL(5,2) | NULL | Final verified hours |
| `policy_version_id` | UUID | FK → policy_versions.id, NULL | Policy version used |
| `verified_by` | UUID | FK → users.id, NULL | Who verified |
| `verified_at` | TIMESTAMPTZ | NULL | Verification timestamp |
| `rejection_reason` | TEXT | NULL | Reason for rejection |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |
| `deleted_at` | TIMESTAMPTZ | NULL | Soft delete timestamp |

**Multi-shift model (approved Phase 1.1):**
- Multiple `attendance_records` rows per (`intern_id`, `work_date`) are ALLOWED — one row per shift.
- NO `UNIQUE(intern_id, work_date)` constraint.
- Overlapping shifts for the same intern are forbidden: enforced by a PostgreSQL exclusion constraint on `tstzrange(time_in, time_out)` per intern (requires `btree_gist`), backed by an application-level check. Records with NULL `time_in`/`time_out` (in-progress/draft) are handled by the app-level check.
- `work_date` is assigned from the organization-local date at write time; `time_in`/`time_out` remain absolute TIMESTAMPTZ instants, so overnight shifts are representable.

**Indexes:**
- `idx_attendance_intern_id` ON `intern_id`
- `idx_attendance_work_date` ON `work_date`
- `idx_attendance_status` ON `status`
- `idx_attendance_intern_date` ON (`intern_id`, `work_date`)
- `idx_attendance_intern_timerange` ON (`intern_id`, `time_in`, `time_out`) — supports overlap checks

**Constraints:**
- CHECK (`time_out` IS NULL OR `time_in` IS NULL OR `time_out` > `time_in`) — same-day ordering; overnight shifts pending policy (time_out may precede time_in across midnight, revisit when overnight policy is resolved)
- CHECK (`break_minutes` >= 0)
- EXCLUDE overlap constraint per design above (btree_gist)

---

#### `attendance_events`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Event identifier |
| `attendance_record_id` | UUID | FK → attendance_records.id, NOT NULL | Parent record |
| `event_type` | VARCHAR(50) | NOT NULL | Event type (time_in, time_out, break_start, break_end, note) |
| `event_timestamp` | TIMESTAMPTZ | NOT NULL | When event occurred |
| `device_timestamp` | TIMESTAMPTZ | NULL | Device-recorded time |
| `server_timestamp` | TIMESTAMPTZ | DEFAULT NOW() | Server receipt time |
| `client_event_id` | VARCHAR(255) | UNIQUE, NULL | Client-generated ID for idempotency |
| `payload` | JSONB | NULL | Additional event data |
| `created_by` | UUID | FK → users.id, NOT NULL | Who created event |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |

**Indexes:**
- `idx_events_record_id` ON `attendance_record_id`
- `idx_events_client_event_id` ON `client_event_id`
- `idx_events_timestamp` ON `event_timestamp`

---

#### `attendance_adjustments`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Adjustment identifier |
| `attendance_record_id` | UUID | FK → attendance_records.id, NOT NULL | Record being adjusted |
| `adjustment_type` | VARCHAR(50) | NOT NULL | Type (correction, manual_entry, void) |
| `reason` | TEXT | NOT NULL | Reason for adjustment |
| `original_values` | JSONB | NOT NULL | Before values |
| `new_values` | JSONB | NOT NULL | After values |
| `requested_by` | UUID | FK → users.id, NOT NULL | Who requested |
| `requested_at` | TIMESTAMPTZ | DEFAULT NOW() | Request timestamp |
| `reviewed_by` | UUID | FK → users.id, NULL | Who reviewed |
| `reviewed_at` | TIMESTAMPTZ | NULL | Review timestamp |
| `status` | VARCHAR(50) | DEFAULT 'pending' | Status (pending, approved, rejected) |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

**Indexes:**
- `idx_adjustments_record_id` ON `attendance_record_id`
- `idx_adjustments_status` ON `status`
- `idx_adjustments_requested_by` ON `requested_by`

---

#### `attendance_verifications`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Verification identifier |
| `attendance_record_id` | UUID | FK → attendance_records.id, NOT NULL | Record being verified |
| `verifier_id` | UUID | FK → users.id, NOT NULL | Who verified |
| `verification_type` | VARCHAR(50) | NOT NULL | Type (approve, reject, request_clarification) |
| `comments` | TEXT | NULL | Verification comments |
| `verified_at` | TIMESTAMPTZ | DEFAULT NOW() | Verification timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |

**Indexes:**
- `idx_verifications_record_id` ON `attendance_record_id`
- `idx_verifications_verifier_id` ON `verifier_id`

---

#### `hour_ledger`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Ledger entry identifier |
| `intern_id` | UUID | FK → intern_profiles.id, NOT NULL | Intern reference |
| `attendance_record_id` | UUID | FK → attendance_records.id, NULL | Source record |
| `entry_type` | VARCHAR(50) | NOT NULL | Type (regular, overtime, adjustment, correction, reversal) |
| `hours` | DECIMAL(5,2) | NOT NULL | Hours amount |
| `description` | TEXT | NULL | Entry description |
| `policy_version_id` | UUID | FK → policy_versions.id, NULL | Policy version used |
| `created_by` | UUID | FK → users.id, NOT NULL | Who created entry |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `reversed_at` | TIMESTAMPTZ | NULL | Reversal timestamp |
| `reversed_by` | UUID | FK → users.id, NULL | Who reversed |

**Indexes:**
- `idx_ledger_intern_id` ON `intern_id`
- `idx_ledger_record_id` ON `attendance_record_id`
- `idx_ledger_entry_type` ON `entry_type`
- `idx_ledger_created_at` ON `created_at`

---

### 2.4 Policies & Configuration

#### `policies`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Policy identifier |
| `name` | VARCHAR(255) | NOT NULL | Policy name |
| `description` | TEXT | NULL | Policy description |
| `policy_type` | VARCHAR(50) | NOT NULL | Type (attendance, overtime, lateness, etc.) |
| `scope` | VARCHAR(50) | NOT NULL | Scope (organization, batch, site, intern) |
| `scope_id` | UUID | NULL | Polymorphic scope reference — target table depends on `scope`; NO FK (validated at app layer) |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_by` | UUID | FK → users.id, NOT NULL | Who created |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

---

#### `policy_versions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Version identifier |
| `policy_id` | UUID | FK → policies.id, NOT NULL | Policy reference |
| `version_number` | INTEGER | NOT NULL | Version number |
| `rules` | JSONB | NOT NULL | Policy rules (JSON) |
| `effective_from` | DATE | NOT NULL | Effective start date |
| `effective_to` | DATE | NULL | Effective end date |
| `created_by` | UUID | FK → users.id, NOT NULL | Who created version |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `approved_by` | UUID | FK → users.id, NULL | Who approved |
| `approved_at` | TIMESTAMPTZ | NULL | Approval timestamp |

**Constraints:**
- UNIQUE(`policy_id`, `version_number`)
- Overlapping `effective_from`/`effective_to` ranges for the same policy are prevented at application layer (only one version may be "current" per effective date); consider an exclusion constraint on `daterange(effective_from, effective_to)` in Phase 2.

**Example Rules JSONB:** *(shape illustration ONLY — every value below is a placeholder pending official policy confirmation Q-001..Q-008. Do NOT copy these numbers into seeds, fixtures, or code.)*
```json
{
  "daily_limit_hours": "<hours per policy — UNRESOLVED Q-001>",
  "max_daily_hours": "<optional cap — policy>",
  "max_weekly_hours": "<optional cap — policy>",
  "allowed_workdays": [1, 2, 3, 4, 5],
  "break_deduction_minutes": "<per policy — UNRESOLVED Q-002>",
  "overtime_threshold_hours": "<per policy — UNRESOLVED Q-005>",
  "lateness_deduction": "<formula — UNRESOLVED Q-003>",
  "weekend_policy": "no_work",
  "holiday_policy": "no_work"
}
```

---

### 2.5 Documents & Requirements

#### `documents`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Document identifier |
| `intern_id` | UUID | FK → intern_profiles.id, NOT NULL | Intern reference |
| `document_type` | VARCHAR(50) | NOT NULL | Type (resume, cover_letter, endorsement, etc.) |
| `title` | VARCHAR(255) | NOT NULL | Document title |
| `file_url` | TEXT | NOT NULL | Storage URL |
| `file_name` | VARCHAR(255) | NOT NULL | Original filename |
| `file_size` | INTEGER | NOT NULL | File size in bytes |
| `mime_type` | VARCHAR(100) | NOT NULL | MIME type |
| `status` | VARCHAR(50) | DEFAULT 'pending' | Status (pending, approved, rejected) |
| `submitted_at` | TIMESTAMPTZ | DEFAULT NOW() | Submission timestamp |
| `reviewed_by` | UUID | FK → users.id, NULL | Who reviewed |
| `reviewed_at` | TIMESTAMPTZ | NULL | Review timestamp |
| `rejection_reason` | TEXT | NULL | Rejection reason |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |
| `deleted_at` | TIMESTAMPTZ | NULL | Soft delete |

**Indexes:**
- `idx_documents_intern_id` ON `intern_id`
- `idx_documents_type` ON `document_type`
- `idx_documents_status` ON `status`

---

#### `requirements_checklist`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Requirement identifier |
| `intern_id` | UUID | FK → intern_profiles.id, NOT NULL | Intern reference |
| `requirement_type` | VARCHAR(50) | NOT NULL | Type (pre_ojt, during_ojt, post_ojt, checkpoint) |
| `requirement_name` | VARCHAR(255) | NOT NULL | Requirement name |
| `description` | TEXT | NULL | Description |
| `due_date` | DATE | NULL | Deadline |
| `status` | VARCHAR(50) | DEFAULT 'pending' | Status (pending, submitted, approved, rejected) |
| `document_id` | UUID | FK → documents.id, NULL | Related document |
| `completed_at` | TIMESTAMPTZ | NULL | Completion timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

---

### 2.6 Audit & Logging

#### `audit_logs`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Log identifier |
| `user_id` | UUID | FK → users.id, NULL | Who performed action |
| `action` | VARCHAR(100) | NOT NULL | Action type |
| `entity_type` | VARCHAR(50) | NOT NULL | Entity type affected |
| `entity_id` | UUID | NULL | Entity identifier |
| `old_values` | JSONB | NULL | Previous values |
| `new_values` | JSONB | NULL | New values |
| `ip_address` | INET | NULL | Client IP |
| `user_agent` | TEXT | NULL | Client info |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Log timestamp |

**Indexes:**
- `idx_audit_user_id` ON `user_id`
- `idx_audit_entity` ON (`entity_type`, `entity_id`)
- `idx_audit_created_at` ON `created_at`
- `idx_audit_action` ON `action`

---

### 2.7 Sync & Devices

#### `registered_devices`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Device identifier |
| `user_id` | UUID | FK → users.id, NOT NULL | User reference |
| `device_id` | VARCHAR(255) | UNIQUE, NOT NULL | Unique device ID |
| `platform` | VARCHAR(20) | NOT NULL | Platform (android, ios, web) |
| `app_version` | VARCHAR(50) | NOT NULL | App version |
| `device_name` | VARCHAR(255) | NULL | Device name/model |
| `os_version` | VARCHAR(50) | NULL | OS version |
| `last_sync_at` | TIMESTAMPTZ | NULL | Last sync timestamp |
| `is_active` | BOOLEAN | DEFAULT true | Active status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

**Indexes:**
- `idx_devices_user_id` ON `user_id`
- `idx_devices_device_id` ON `device_id`

---

#### `sync_metadata`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Sync record identifier |
| `client_event_id` | VARCHAR(255) | UNIQUE, NOT NULL | Client-generated event ID (idempotency key) |
| `server_event_id` | UUID | FK → attendance_events.id, NULL | Server event ID after processing |
| `device_id` | VARCHAR(255) | FK → registered_devices.device_id, NOT NULL | Device identifier |
| `user_id` | UUID | FK → users.id, NOT NULL | User reference |
| `sync_status` | VARCHAR(50) | NOT NULL | Status (pending, synced, conflict, error) |
| `device_timestamp` | TIMESTAMPTZ | NOT NULL | Device event time |
| `server_timestamp` | TIMESTAMPTZ | NULL | Server receipt time |
| `payload` | JSONB | NOT NULL | Event payload |
| `error_message` | TEXT | NULL | Error details |
| `retry_count` | INTEGER | DEFAULT 0 | Retry attempts |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `synced_at` | TIMESTAMPTZ | NULL | Sync completion time |

**Indexes:**
- `idx_sync_client_event_id` ON `client_event_id`
- `idx_sync_user_id` ON `user_id`
- `idx_sync_status` ON `sync_status`
- `idx_sync_device_id` ON `device_id`

---

### 2.8 Activities & Progress

#### `daily_activities`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Activity identifier |
| `intern_id` | UUID | FK → intern_profiles.id, NOT NULL | Intern reference |
| `date` | DATE | NOT NULL | Activity date |
| `description` | TEXT | NOT NULL | Activity description |
| `hours_spent` | DECIMAL(4,2) | NULL | Hours spent |
| `supervisor_notes` | TEXT | NULL | Supervisor comments |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Record update |

**Indexes:**
- `idx_activities_intern_id` ON `intern_id`
- `idx_activities_date` ON `date`

---

#### `performance_evaluations`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Evaluation identifier |
| `intern_id` | UUID | FK → intern_profiles.id, NOT NULL | Intern reference |
| `supervisor_id` | UUID | FK → users.id, NOT NULL | Evaluator |
| `evaluation_period` | VARCHAR(50) | NOT NULL | Period (e.g., "250_hours", "500_hours") |
| `knowledge_score` | DECIMAL(6,2) | NULL | Raw knowledge score — scale TBD (UNRESOLVED) |
| `skills_score` | DECIMAL(6,2) | NULL | Raw skills score — scale TBD (UNRESOLVED) |
| `overall_score` | DECIMAL(6,2) | NULL | Raw overall score — scale TBD (UNRESOLVED) |
| `knowledge_rating` | SMALLINT | NULL | Converted 1–5 rating — NULL until official scale confirmed |
| `skills_rating` | SMALLINT | NULL | Converted 1–5 rating — NULL until official scale confirmed |
| `overall_rating` | SMALLINT | NULL | Converted 1–5 rating — NULL until official scale confirmed |
| `comments` | TEXT | NULL | Evaluation comments |
| `evaluated_at` | TIMESTAMPTZ | DEFAULT NOW() | Evaluation timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation |

---

### 2.9 Notifications (MVP: in-app only)

#### `notifications`

In-app notifications for verification results, rejections, deadlines, checkpoints, and system alerts. MVP scope is in-app only; push/email are future channels (see open-questions PD-005).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Notification identifier |
| `user_id` | UUID | FK → users.id, NOT NULL | Recipient |
| `type` | VARCHAR(50) | NOT NULL | Type (verification, rejection, correction, adjustment_review, document_review, requirement_deadline, checkpoint, sync_alert, system) |
| `title` | VARCHAR(255) | NOT NULL | Notification title |
| `body` | TEXT | NULL | Notification body |
| `entity_type` | VARCHAR(50) | NULL | Deep-link target type (e.g., attendance_record) |
| `entity_id` | UUID | NULL | Deep-link target id |
| `channel` | VARCHAR(20) | DEFAULT 'in_app' | Channel (in_app; push/email reserved) |
| `is_read` | BOOLEAN | DEFAULT false | Read status |
| `read_at` | TIMESTAMPTZ | NULL | Read timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

**Indexes:**
- `idx_notifications_user` ON (`user_id`, `is_read`, `created_at` DESC)
- `idx_notifications_entity` ON (`entity_type`, `entity_id`)

---

### 2.10 Security Tokens

Single-use token records for password reset, email verification, and invitations. **Only SHA-256 hashes of tokens are stored** — raw tokens are delivered once via email and never persisted. All tokens expire and are single-use (`used_at` set on consumption). See `docs/architecture/authentication-workflow.md` §5.6.

#### `password_reset_tokens`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Token identifier |
| `user_id` | UUID | FK → users.id, NOT NULL | Target user |
| `token_hash` | VARCHAR(64) | UNIQUE, NOT NULL | SHA-256 hash of raw token |
| `expires_at` | TIMESTAMPTZ | NOT NULL | Expiry (suggested: 1 hour) |
| `used_at` | TIMESTAMPTZ | NULL | Consumption timestamp (NULL = unused) |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### `email_verification_tokens`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Token identifier |
| `user_id` | UUID | FK → users.id, NOT NULL | Target user |
| `token_hash` | VARCHAR(64) | UNIQUE, NOT NULL | SHA-256 hash of raw token |
| `expires_at` | TIMESTAMPTZ | NOT NULL | Expiry (suggested: 24 hours) |
| `used_at` | TIMESTAMPTZ | NULL | Consumption timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### `invitation_tokens`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK | Token identifier |
| `email` | VARCHAR(255) | NOT NULL | Invited email address |
| `token_hash` | VARCHAR(64) | UNIQUE, NOT NULL | SHA-256 hash of raw token |
| `role_name` | VARCHAR(50) | NULL | Intended role for the invited account |
| `invited_by` | UUID | FK → users.id, NULL | Who sent the invite |
| `expires_at` | TIMESTAMPTZ | NOT NULL | Expiry (suggested: 7 days) |
| `used_at` | TIMESTAMPTZ | NULL | Consumption timestamp |
| `accepted_at` | TIMESTAMPTZ | NULL | Acceptance timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

**Revocation behavior:** tokens cannot be individually revoked before expiry; issuing a new token for the same purpose invalidates prior unused tokens for that user/email (application-enforced). Consumed tokens (`used_at` set) are rejected on reuse.

---

## 3. Entity Relationship Summary

```
users (1) ──────< user_roles >────── (many) roles
users (1) ──────< intern_profiles >── (1) intern (profile)
users (1) ──────< supervisor_profiles >── (1) supervisor (profile)
users (1) ──────< coordinator_profiles >── (1) coordinator (profile)

intern_profiles (1) ──────< attendance_records >── (many) attendance_events
intern_profiles (1) ──────< hour_ledger >── (many) ledger entries
intern_profiles (1) ──────< documents >── (many) documents
intern_profiles (1) ──────< daily_activities >── (many) activities
intern_profiles (1) ──────< performance_evaluations >── (many) evaluations

attendance_records (1) ──────< attendance_adjustments >── (many) adjustments
attendance_records (1) ──────< attendance_verifications >── (many) verifications

policies (1) ──────< policy_versions >── (many) versions
attendance_records (many) ──────> policy_versions (1) [which policy was used]

organizations (1) ──────< departments >── (many) departments
organizations (1) ──────< internship_sites >── (many) sites
organizations (1) ──────< batches >── (many) batches

departments (1) ──────< intern_profiles >── (many) interns
departments (1) ──────< supervisor_profiles >── (many) supervisors

batches (1) ──────< intern_profiles >── (many) interns
batches (1) ──────< batch_coordinators >── (many) coordinators (users)
internship_sites (1) ──────< intern_profiles >── (many) interns
supervisor_profiles (1) ──────< intern_profiles >── (many) assigned interns

supervisor_assignments: intern_profiles (1) ──────< supervisor_assignments >── (many) history rows
                        users/supervisor (1) ──────< supervisor_assignments >── (many) assignments

notifications: users (1) ──────< notifications >── (many) notifications
audit_logs: users (1) ──────< audit_logs >── (many) actions
password_reset_tokens / email_verification_tokens / invitation_tokens: users/email (1) ──────< tokens >── (many)
requirements_checklist: intern_profiles (1) ──────< requirements_checklist >── (many); documents (1) ──< requirements_checklist (document_id)
```

---

## 4. Data Dictionary - Key Fields

### 4.1 Status Values

| Entity | Field | Possible Values |
|--------|-------|-----------------|
| `attendance_records` | `status` | `in_progress`, `draft`, `pending`, `verified`, `rejected`, `corrected` |
| `attendance_adjustments` | `status` | `pending`, `approved`, `rejected` |
| `attendance_adjustments` | `adjustment_type` | `correction`, `manual_entry`, `void` |
| `attendance_verifications` | `verification_type` | `approve`, `reject`, `request_clarification` |
| `documents` | `status` | `pending`, `approved`, `rejected` |
| `requirements_checklist` | `status` | `pending`, `submitted`, `approved`, `rejected` |
| `sync_metadata` | `sync_status` | `pending`, `synced`, `conflict`, `error` |
| `intern_profiles` | `status` | `active`, `completed`, `withdrawn` |
| `notifications` | `type` | `verification`, `rejection`, `correction`, `adjustment_review`, `document_review`, `requirement_deadline`, `checkpoint`, `sync_alert`, `system` |
| `notifications` | `channel` | `in_app` (MVP), `push`/`email` (future) |
| `hour_ledger` | `entry_type` | `regular`, `overtime`, `adjustment`, `correction`, `reversal` |

**State model note (approved Phase 1.1):** three DISTINCT state concepts exist and must not be conflated:
1. **Client sync status** (local SQLite): `pending`, `processing`, `synced`, `conflict`, `error`, `archived` — offline queue state.
2. **Server ingestion status** (`sync_metadata.sync_status`): `pending`, `synced`, `conflict`, `error` — whether the server accepted the event.
3. **Attendance verification status** (`attendance_records.status`): `in_progress`, `draft`, `pending`, `verified`, `rejected`, `corrected` — supervisor review lifecycle. Sync success NEVER implies verification.

### 4.2 Event Types

| Entity | Field | Possible Values |
|--------|-------|-----------------|
| `attendance_events` | `event_type` | `time_in`, `time_out`, `break_start`, `break_end`, `note` |
| `attendance_adjustments` | `adjustment_type` | `correction`, `manual_entry`, `void` |
| `attendance_verifications` | `verification_type` | `approve`, `reject`, `request_clarification` |
| `hour_ledger` | `entry_type` | `regular`, `overtime`, `adjustment`, `correction`, `reversal` |

---

## 5. Indexes & Performance

### 5.1 Critical Indexes

```sql
-- Attendance queries (most frequent)
CREATE INDEX idx_attendance_intern_workdate ON attendance_records(intern_id, work_date);
CREATE INDEX idx_attendance_status_workdate ON attendance_records(status, work_date);

-- Overlap prevention (requires btree_gist extension)
-- ALTER TABLE attendance_records ADD CONSTRAINT excl_attendance_overlap
--   EXCLUDE USING gist (intern_id WITH =, tstzrange(time_in, time_out) WITH &&)
--   WHERE (time_in IS NOT NULL AND time_out IS NOT NULL);

-- Verification queue
CREATE INDEX idx_attendance_pending ON attendance_records(status, verified_by)
  WHERE status = 'pending';

-- Hour ledger aggregation
CREATE INDEX idx_ledger_intern_date ON hour_ledger(intern_id, created_at);

-- Sync operations
CREATE INDEX idx_sync_pending ON sync_metadata(sync_status, created_at) 
  WHERE sync_status = 'pending';

-- Audit trail
CREATE INDEX idx_audit_entity_time ON audit_logs(entity_type, entity_id, created_at);
```

### 5.2 Partitioning Strategy (Future)

For large-scale deployment:
- Partition `attendance_records` by `work_date` (monthly, org-local calendar date)
- Partition `audit_logs` by `created_at` (monthly)
- Partition `hour_ledger` by `created_at` (monthly)

---

## 6. Data Retention Policies

| Entity | Retention | Reason |
|--------|-----------|--------|
| `users` | Indefinite (soft delete) | Account history |
| `attendance_records` | 7 years | Legal/audit requirement |
| `attendance_events` | 7 years | Audit trail |
| `audit_logs` | 7 years | Compliance |
| `documents` | 7 years | Legal requirement |
| `sync_metadata` | 1 year | Operational |
| `sessions` | 30 days after expiry | Security |
| `notifications` | 90 days | Operational |
| `password_reset_tokens` | Until expiry + 7 days | Security hygiene |
| `email_verification_tokens` | Until expiry + 7 days | Security hygiene |
| `invitation_tokens` | Until expiry + 7 days | Security hygiene |
| `supervisor_assignments` | 7 years | Audit trail |
| `batch_coordinators` | Indefinite (ended rows retained) | Audit trail |

---

## 7. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial ERD from canonical docs |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Audit corrections: TIMESTAMPTZ, work_date, in_progress status, multi-shift model, new entities (batch_coordinators, supervisor_assignments, notifications, token tables), users phone/lockout columns, sync FKs, raw-score evaluations |
| 1.1.1 | 2026-12-12 | Devin (Phase 1.1.1) | Fixed A-208→A-206 reference, partition column date→work_date, hour_ledger reversal entry_type |
