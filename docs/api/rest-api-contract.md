# REST API Contract Draft

> **Document Status:** Phase 1.1 — Corrected after Validation Audit
> **Source:** DTR System §3, Developer Handoff §3
> **Last Updated:** 2026-12-12
> **Base URL:** `/api/v1`
> **Content-Type:** `application/json`
> **Authentication:** Web = HttpOnly session cookie + CSRF token; Mobile = Bearer access token + refresh token (see §1.5)

---

## 1. API Conventions

### 1.1 Standard Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error message",
    "details": [ ... ] // Optional field-level errors
  }
}
```

### 1.2 HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, PATCH |
| 201 | Created | Successful POST |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Validation errors, malformed request |
| 401 | Unauthorized | Missing/invalid authentication |
| 403 | Forbidden | Authenticated but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate/conflict (e.g., sync conflict) |
| 422 | Unprocessable Entity | Business logic validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |

### 1.3 Pagination

Query parameters:
- `page` (default: 1)
- `limit` (default: 20, max: 100)
- `sort` (field name)
- `order` (asc/desc)

### 1.4 Filtering

Query parameters:
- `filter[field]=value`
- `filter[field][operator]=value` (gt, lt, gte, lte, like, in)

### 1.5 Authentication Transport

Two credential mechanisms are supported; clients use ONE per platform:

| Client | Mechanism | Details |
|--------|-----------|---------|
| **Web** (`apps/web`) | HttpOnly session cookie | `Set-Cookie` on login; `SameSite=Strict`, `Secure` (HTTPS), `HttpOnly`. Refresh via `POST /auth/refresh` using the cookie. CSRF token required on mutating requests (double-submit cookie pattern). |
| **Android** (`apps/mobile`) | Bearer tokens | `Authorization: Bearer <access_token>` on every request. Access token ~1h; refresh token ~30d stored in `expo-secure-store`. Refresh via `POST /auth/refresh` with `refresh_token` in body. |

The backend accepts either mechanism on protected endpoints and resolves both to the same internal user identity. Token contents never grant roles by themselves — roles/permissions are re-checked per request.

### 1.6 Naming & Serialization Convention

| Layer | Convention | Canonical doc |
|-------|-----------|---------------|
| Database columns | `snake_case` | `docs/database/erd-data-dictionary.md` |
| **API JSON (this document)** | `snake_case` | This document |
| Internal TypeScript | `camelCase` | `packages/shared-types` |

**Mapping responsibility:** the Express backend serializes domain objects (camelCase) to snake_case JSON on responses and parses snake_case request bodies to camelCase. Web/mobile API clients do the inverse. This mapping is a dedicated serializer concern — never hand-mix conventions inside a layer.

### 1.7 ID Semantics

- `intern_id` in all requests/responses = **`intern_profiles.id`** (the OJT profile), NOT `users.id`.
- `user_id` = `users.id` (login identity). Where an endpoint needs the user identity (e.g., filtering by account), `user_id` is provided as a separate parameter.
- `supervisor_id` = `users.id` of the supervisor.
- `verified_by`, `reviewed_by`, `requested_by`, `created_by` = `users.id`.

### 1.8 Attendance Status Values

`attendance_records.status` uses the server-side verification lifecycle:

| Status | Meaning |
|--------|---------|
| `in_progress` | Active shift — `time_in` recorded, `time_out` pending |
| `draft` | Incomplete record (manual draft) |
| `pending` | `time_out` recorded, awaiting supervisor verification |
| `verified` | Approved — immutable |
| `rejected` | Rejected — correction path only |
| `corrected` | Adjustment applied, awaiting re-verification |

Client-side sync states (`pending`, `processing`, `synced`, `conflict`, `error`, `archived`) are a SEPARATE concept tracked locally — sync success never implies verification.

---

## 2. Authentication Endpoints

### 2.1 Google OAuth Login

```
POST /api/v1/auth/google
```

**Request:**
```json
{
  "id_token": "string (Google ID token)",
  "device_info": {
    "platform": "android|web|ios",
    "device_id": "string",
    "app_version": "string"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "roles": ["intern"],
      "avatar_url": "https://..."
    },
    "access_token": "jwt_token",
    "refresh_token": "jwt_token",
    "expires_in": 3600
  }
}
```

---

### 2.2 Password Login

```
POST /api/v1/auth/login
```

**Request:**
```json
{
  "email": "user@example.com",
  "password": "string",
  "device_info": {
    "platform": "android|web|ios",
    "device_id": "string",
    "app_version": "string"
  }
}
```

**Response (200):** Same as Google OAuth

---

### 2.3 Refresh Token

```
POST /api/v1/auth/refresh
```

**Request:**
```json
{
  "refresh_token": "jwt_token"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "access_token": "new_jwt_token",
    "refresh_token": "new_refresh_token",
    "expires_in": 3600
  }
}
```

---

### 2.4 Logout

```
POST /api/v1/auth/logout
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 2.5 Link Google Account

```
POST /api/v1/auth/link-google
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "id_token": "google_id_token"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "google_linked": true
  }
}
```

---

### 2.6 Password Reset Request

```
POST /api/v1/auth/forgot-password
```

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "If the email exists, a reset link has been sent"
}
```

---

### 2.7 Password Reset

```
POST /api/v1/auth/reset-password
```

**Request:**
```json
{
  "token": "reset_token",
  "new_password": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

### 2.8 Unlink Google Account

```
POST /api/v1/auth/unlink-google
```

**Headers:** `Authorization: Bearer <token>` (mobile) or session cookie (web)

**Request:**
```json
{
  "password": "current_password"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { "google_linked": false }
}
```

**Error (400):** No password set — cannot unlink (would lose all credentials)

---

### 2.9 Verify Email

```
POST /api/v1/auth/verify-email
```

**Request:**
```json
{ "token": "email_verification_token" }
```

**Response (200):**
```json
{ "success": true, "message": "Email verified successfully" }
```

---

### 2.10 Accept Invitation

```
POST /api/v1/auth/accept-invitation
```

**Request:**
```json
{
  "token": "invitation_token",
  "first_name": "Jane",
  "last_name": "Smith",
  "password": "string"
}
```

**Response (200):** Same shape as login response (user + tokens)

---

### 2.11 Change Password

```
PUT /api/v1/users/me/password
```

**Headers:** `Authorization: Bearer <token>` or session cookie

**Request:**
```json
{
  "current_password": "string",
  "new_password": "string"
}
```

**Response (200):**
```json
{ "success": true, "message": "Password changed successfully" }
```

**Side effects:** all existing sessions for the user are revoked (re-login required).

---

### 2.12 Session Management

```
GET /api/v1/auth/sessions        — list own active sessions/devices
DELETE /api/v1/auth/sessions/:id — revoke a specific session
POST /api/v1/auth/logout-all     — revoke all sessions except current
```

**Response (200) for GET:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "device_info": { "platform": "android", "device_name": "Galaxy S23" },
      "ip_address": "203.0.113.10",
      "last_activity_at": "2026-12-12T10:00:00Z",
      "created_at": "2026-12-01T08:00:00Z",
      "current": true
    }
  ]
}
```

---

## 3. User Management Endpoints

### 3.1 Get Current User

```
GET /api/v1/users/me
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "roles": ["intern"],
    "profile": {
      "intern_id": "uuid",
      "student_id": "2024-001",
      "department": "BSIT",
      "batch": "2024-2025",
      "site": "MPDO Angat"
    }
  }
}
```

---

### 3.2 Update Current User

```
PUT /api/v1/users/me
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+639123456789"
}
```

**Response (200):** Updated user object

---

### 3.3 List Users (Admin/Coordinator)

```
GET /api/v1/users
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `role` - Filter by role
- `department_id` - Filter by department
- `batch_id` - Filter by batch
- `is_active` - Filter by status
- `search` - Search by name/email

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "roles": ["intern"],
      "is_active": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

### 3.4 Create User (Admin Only)

```
POST /api/v1/users
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "email": "newuser@example.com",
  "first_name": "Jane",
  "last_name": "Smith",
  "role": "intern",
  "department_id": "uuid",
  "batch_id": "uuid"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "newuser@example.com",
    "first_name": "Jane",
    "last_name": "Smith",
    "roles": ["intern"],
    "temporary_password": "generated_password"
  }
}
```

---

### 3.4a Send Invitation (Admin Only)

```
POST /api/v1/users/invitations
```

**Request:**
```json
{
  "email": "newuser@example.com",
  "role": "intern",
  "first_name": "Jane",
  "last_name": "Smith"
}
```

**Response (201):** Invitation created; single-use token emailed to the invitee (valid 7 days). The invitee completes registration via `POST /api/v1/auth/accept-invitation`.

---

### 3.4b Get User by ID (Admin/Coordinator)

```
GET /api/v1/users/:id
```

**Response (200):** Full user object including role assignments and profile summary.

---

### 3.4c Update User (Admin Only)

```
PUT /api/v1/users/:id
```

**Request:**
```json
{
  "first_name": "Jane",
  "last_name": "Smith",
  "phone": "+639123456789",
  "is_active": true
}
```

**Response (200):** Updated user object

---

### 3.4d Manage Role Assignments (Admin Only)

```
GET /api/v1/users/:id/roles       — list role assignments
PUT /api/v1/users/:id/roles       — replace full role set
```

**Request (PUT):**
```json
{ "role_ids": ["uuid-role-1", "uuid-role-2"] }
```

**Response (200):** Updated user object. All role changes are audit-logged.

---

### 3.5 Update User Role (Admin Only)

```
PUT /api/v1/users/:id/role
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "role": "supervisor"
}
```

**Response (200):** Updated user object

**Note:** convenience endpoint — sets the user's single primary role. For multi-role users use `PUT /users/:id/roles` (§3.4d).

---

### 3.5a Reactivate User (Admin Only)

```
PUT /api/v1/users/:id/reactivate
```

**Response (200):** Updated user object with `is_active: true`

---

### 3.6 Deactivate User (Admin Only)

```
DELETE /api/v1/users/:id
```

**Headers:** `Authorization: Bearer <token>`

**Response (204):** No Content

---

## 4. Organization Endpoints

### 4.1 List Departments

```
GET /api/v1/organization/departments
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "BSIT",
      "code": "BSIT",
      "is_active": true
    }
  ]
}
```

---

### 4.2 Create Department (Admin Only)

```
POST /api/v1/organization/departments
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "BSIT",
  "code": "BSIT",
  "description": "Bachelor of Science in Information Technology"
}
```

**Response (201):** Created department

---

### 4.2a Update Department (Admin Only)

```
PUT /api/v1/organization/departments/:id
```

**Request:** Same fields as create (all optional) plus `is_active`.

**Response (200):** Updated department

---

### 4.3 List Internship Sites

```
GET /api/v1/organization/sites
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):** List of sites

---

### 4.3a Create Internship Site (Admin Only)

```
POST /api/v1/organization/sites
```

**Request:**
```json
{
  "name": "MPDO Main Office",
  "code": "MPDO-MAIN",
  "address": "Angat, Bulacan",
  "contact_person": "HR Office",
  "contact_email": "hr@mpdo.example",
  "contact_phone": "+63XXX"
}
```

**Response (201):** Created site

---

### 4.3b Update Internship Site (Admin Only)

```
PUT /api/v1/organization/sites/:id
```

**Request:** Same fields as create (all optional) plus `is_active`.

**Response (200):** Updated site

---

### 4.4 List Batches

```
GET /api/v1/organization/batches
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `is_active` - Filter by status
- `year` - Filter by year

**Response (200):** List of batches

---

### 4.5 Create Batch (Admin/Coordinator)

```
POST /api/v1/organization/batches
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "2024-2025 Batch A",
  "code": "2024A",
  "start_date": "2024-06-01",
  "end_date": "2024-12-31",
  "total_hours_required": 500
}
```

**Response (201):** Created batch

---

### 4.5a Get Batch (Admin/Coordinator)

```
GET /api/v1/organization/batches/:id
```

**Response (200):** Batch object

---

### 4.5b Update Batch (Admin/Coordinator)

```
PUT /api/v1/organization/batches/:id
```

**Request:** Same fields as create (all optional) plus `is_active`.

**Response (200):** Updated batch

---

### 4.5c Batch Coordinators (FR-ORG-005)

```
GET    /api/v1/organization/batches/:id/coordinators   — list assigned coordinators
POST   /api/v1/organization/batches/:id/coordinators   — assign coordinator
DELETE /api/v1/organization/batches/:id/coordinators/:userId — end assignment
```

**POST request:**
```json
{ "coordinator_id": "uuid-of-coordinator-user" }
```

**Response (201):** Assignment record

---

### 4.6 Assign Supervisor to Intern

```
POST /api/v1/organization/assignments
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "intern_id": "uuid-of-intern-profile",
  "supervisor_id": "uuid-of-supervisor-user",
  "site_id": "uuid"
}
```

**Note:** `intern_id` = `intern_profiles.id`; `supervisor_id` = `users.id`.

**Response (201):** Assignment created — writes `supervisor_assignments` row and updates `intern_profiles.supervisor_id`.

---

### 4.6a List Assignments (Admin/Coordinator)

```
GET /api/v1/organization/assignments
```

**Query Parameters:**
- `intern_id` — intern_profiles.id
- `supervisor_id` — users.id
- `active_only` — default true (ended_at IS NULL)

**Response (200):** List of assignment records

---

### 4.6b End Assignment (Admin/Coordinator)

```
DELETE /api/v1/organization/assignments/:id
```

**Request:**
```json
{ "reason": "Supervisor rotated" }
```

**Response (200):** Updated assignment with `ended_at` set. Intern's `supervisor_id` cleared if this was the active assignment.

---

### 4.6c Intern Profile (Admin/Coordinator)

```
GET /api/v1/organization/interns/:id          — get intern profile (intern_profiles.id)
PUT /api/v1/organization/interns/:id          — update profile (batch, site, supervisor, dates, status)
```

**PUT request:**
```json
{
  "batch_id": "uuid",
  "site_id": "uuid",
  "department_id": "uuid",
  "supervisor_id": "uuid",
  "start_date": "2026-01-15",
  "end_date": "2026-06-15",
  "status": "active"
}
```

**Response (200):** Updated intern profile

---

## 5. Attendance/DTR Endpoints

### 5.1 Get Current Active Shift

```
GET /api/v1/attendance/active
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "work_date": "2026-12-12",
    "time_in": "2026-12-12T08:00:00Z",
    "elapsed_minutes": 120,
    "status": "in_progress"
  }
}
```

**Response (404):** No active shift

---

### 5.2 Record Time In

```
POST /api/v1/attendance/time-in
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "notes": "Starting shift",
  "client_event_id": "uuid" // For idempotency
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "work_date": "2026-12-12",
    "time_in": "2026-12-12T08:00:00Z",
    "status": "in_progress"
  }
}
```

**Error (409):** Active shift already exists (`DUPLICATE_ENTRY`)

---

### 5.3 Record Time Out

```
POST /api/v1/attendance/time-out
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "break_minutes": 60,
  "notes": "Completed tasks",
  "client_event_id": "uuid"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "work_date": "2026-12-12",
    "time_in": "2026-12-12T08:00:00Z",
    "time_out": "2026-12-12T17:00:00Z",
    "break_minutes": 60,
    "net_hours": 8.0,
    "status": "pending"
  }
}
```

---

### 5.4 Record Break

```
POST /api/v1/attendance/break
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "break_type": "start|end",
  "duration_minutes": 30,
  "client_event_id": "uuid"
}
```

**Response (200):** Updated attendance record

---

### 5.5 Get Attendance Records

```
GET /api/v1/attendance
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `intern_id` - Filter by intern profile (supervisor/admin only) — `intern_profiles.id`
- `user_id` - Filter by user account — `users.id`
- `work_date_from`, `work_date_to` - Work-date range (org-local dates)
- `status` - Filter by status (`in_progress`, `draft`, `pending`, `verified`, `rejected`, `corrected`)
- `page`, `limit` - Pagination
- `sort`, `order` - Sorting

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "intern": {
        "id": "uuid-intern-profile",
        "user_id": "uuid-user",
        "name": "John Doe",
        "student_id": "2024-001"
      },
      "work_date": "2026-12-12",
      "time_in": "2026-12-12T08:00:00Z",
      "time_out": "2026-12-12T17:00:00Z",
      "break_minutes": 60,
      "net_hours": 8.0,
      "regular_hours": 8.0,
      "overtime_hours": 0,
      "verified_hours": null,
      "status": "pending",
      "verified_by": null,
      "verified_at": null
    }
  ],
  "meta": { ... }
}
```

---

### 5.6 Get Attendance Record by ID

```
GET /api/v1/attendance/:id
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):** Single attendance record with full details

---

### 5.7 Manual Entry / Correction

```
POST /api/v1/attendance/:id/adjustments
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "adjustment_type": "correction|manual_entry|void",
  "reason": "Forgot to clock out",
  "new_values": {
    "time_out": "2026-12-12T17:00:00Z",
    "break_minutes": 60
  }
}
```

**Response (201):** Adjustment request created (`status: pending`)

**Notes:**
- Verified records cannot be edited directly — adjustments are the only path.
- `original_values`/`new_values` are snapshotted server-side for audit.
- Approval routes through `POST /attendance/adjustments/:adjustment_id/review` (§5.7b).

---

### 5.7a List Adjustments

```
GET /api/v1/attendance/adjustments
GET /api/v1/attendance/:id/adjustments
```

**Query Parameters (list):** `status`, `intern_id`, `page`, `limit`

**Response (200):** Paginated adjustment records with `original_values`, `new_values`, `requested_by`, `reviewed_by`, `status`.

---

### 5.7b Review Adjustment (Supervisor/Admin)

```
POST /api/v1/attendance/adjustments/:adjustment_id/review
```

**Request:**
```json
{
  "action": "approve|reject",
  "comments": "Verified against site log"
}
```

**Response (200):** Updated adjustment. On approve: attendance record updated, hour ledger entries adjusted (reversal + new entry), audit logged.

---

### 5.7c List Record Events

```
GET /api/v1/attendance/:id/events
```

**Response (200):** Immutable event history (`time_in`, `time_out`, `break_start`, `break_end`, `note`) with device + server timestamps.

---

### 5.8 Verify Attendance (Supervisor)

```
POST /api/v1/attendance/:id/verify
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "action": "approve|reject|request_clarification",
  "comments": "Verified attendance"
}
```

**Response (200):** Updated attendance record

**Error (403):** Not assigned to this intern
**Error (409):** Already verified

---

### 5.9 Get Pending Verifications (Supervisor)

```
GET /api/v1/attendance/pending
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `intern_id` - Filter by specific intern profile (`intern_profiles.id`)
- `work_date_from`, `work_date_to` - Work-date range
- `page`, `limit` - Pagination

**Response (200):** List of pending records for assigned interns

---

### 5.10 Get Hour Summary

```
GET /api/v1/attendance/hours/summary
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `intern_id` - Filter by intern profile (`intern_profiles.id`; own profile for interns)
- `period` - `daily|weekly|monthly|total`
- `work_date_from`, `work_date_to` - Work-date range

**Response (200):**
```json
{
  "success": true,
  "data": {
    "total_hours": 160.5,
    "regular_hours": 150.0,
    "overtime_hours": 10.5,
    "pending_hours": 8.0,
    "verified_hours": 152.5,
    "shifts_count": 20,
    "period": "monthly"
  }
}
```

**Note:** `regular_hours`/`overtime_hours` require a configured policy threshold — the endpoint returns `POLICY_UNRESOLVED` error until official policy (Q-001/Q-005) is configured. `net_hours`-based totals remain computable.

---

## 6. Policy Endpoints

### 6.1 List Policies

```
GET /api/v1/policies
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `policy_type` - Filter by type
- `scope` - Filter by scope
- `is_active` - Filter by status

**Response (200):** List of policies

---

### 6.2 Get Policy by ID

```
GET /api/v1/policies/:id
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):** Policy with current version

---

### 6.3 Create Policy (Admin/Coordinator)

```
POST /api/v1/policies
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "Standard Attendance Policy",
  "description": "Default OJT attendance rules",
  "policy_type": "attendance",
  "scope": "organization",
  "rules": {
    "daily_limit_hours": 8,
    "max_daily_hours": 10,
    "break_deduction_minutes": 60
  }
}
```

**Response (201):** Created policy

---

### 6.4 Update Policy (Admin/Coordinator)

```
PUT /api/v1/policies/:id
```

**Headers:** `Authorization: Bearer <token>`

**Request:** Same as create, plus `effective_from` date

**Response (200):** Updated policy with new version

---

### 6.5 Get Policy History

```
GET /api/v1/policies/:id/versions
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):** List of all policy versions

---

## 7. Document Endpoints

### 7.1 Upload Document

```
POST /api/v1/documents
```

**Headers:** `Authorization: Bearer <token>`
**Content-Type:** `multipart/form-data`

**Request:**
- `file` - File to upload
- `document_type` - Type (resume, cover_letter, etc.)
- `title` - Document title

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "document_type": "resume",
    "title": "Resume",
    "file_url": "https://storage.../file.pdf",
    "status": "pending",
    "submitted_at": "2026-12-12T10:00:00Z"
  }
}
```

---

### 7.2 List Documents

```
GET /api/v1/documents
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `intern_id` - Filter by intern
- `document_type` - Filter by type
- `status` - Filter by status

**Response (200):** List of documents

---

### 7.3 Review Document (Supervisor/Coordinator)

```
POST /api/v1/documents/:id/review
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "action": "approve|reject",
  "comments": "Document looks good"
}
```

**Response (200):** Updated document

---

### 7.4 Download Document

```
GET /api/v1/documents/:id/download
```

**Headers:** `Authorization: Bearer <token>`

**Response (302):** Redirect to signed URL

---

### 7.5 Get Document

```
GET /api/v1/documents/:id
```

**Response (200):** Document metadata

---

### 7.6 Delete Document (Owner/Admin)

```
DELETE /api/v1/documents/:id
```

**Response (204):** Soft-deleted

---

## 8. Report Endpoints

> All report endpoints share these query parameters unless noted:
> `intern_id` (intern_profiles.id), `batch_id`, `work_date_from`, `work_date_to`, `format` (`pdf|csv|json`).
> Official school-template layouts are UNRESOLVED (Q-007) — `format` selects generic exports until templates are confirmed.

### 8.1 Generate DTR Report (FR-REP-001)

```
GET /api/v1/reports/dtr
```

**Response (200):** File download or JSON data

---

### 8.2 Generate Timesheet / Daily Attendance Sheet (FR-REP-002, FR-REP-003)

```
GET /api/v1/reports/timesheet
GET /api/v1/reports/daily-attendance
```

**Response (200):** File download or JSON data

---

### 8.3 Generate Hour Summary (FR-REP-004)

```
GET /api/v1/reports/hours
```

**Additional params:** `period` - `daily|weekly|monthly|total`

**Response (200):** Report data or file

---

### 8.4 Generate Batch Report (FR-REP-007)

```
GET /api/v1/reports/batch
```

**Response (200):** Report data or file

---

### 8.5 Pending/Unverified Attendance Report (FR-REP-005)

```
GET /api/v1/reports/pending
```

**Response (200):** Records with status `pending`/`corrected`/`in_progress` in range.

---

### 8.6 Supervisor Verification Report (FR-REP-006)

```
GET /api/v1/reports/verification
```

**Additional params:** `supervisor_id` (users.id)

**Response (200):** Verification activity summary per supervisor.

---

### 8.7 Audit/Correction History Report (FR-REP-010-adjacent)

```
GET /api/v1/reports/audit
```

**Additional params:** `user_id`, `entity_type`, `entity_id`

**Response (200):** Audit-trail export (admin/coordinator only).

---

## 9. Sync Endpoints (Android Offline)

### 9.1 Sync Attendance Events

```
POST /api/v1/sync/events
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "events": [
    {
      "client_event_id": "uuid",
      "event_type": "time_in",
      "event_timestamp": "2026-12-12T08:00:00Z",
      "device_timestamp": "2026-12-12T08:00:05Z",
      "device_id": "device-uuid",
      "work_date": "2026-12-12",
      "payload": {
        "notes": "Starting shift"
      }
    }
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "processed": 1,
    "failed": 0,
    "results": [
      {
        "client_event_id": "uuid",
        "status": "synced",
        "server_event_id": "uuid",
        "server_timestamp": "2026-12-12T08:00:10Z"
      }
    ]
  }
}
```

**Result statuses:** `synced` (accepted), `duplicate` (already ingested — idempotent replay), `conflict` (needs resolution), `error` (retryable).

**Error (409):** Conflict detected

---

### 9.2 Get Sync Status

```
GET /api/v1/sync/status
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "pending_count": 5,
    "conflict_count": 0,
    "error_count": 1,
    "last_sync_at": "2026-12-12T10:00:00Z",
    "device_id": "device-uuid"
  }
}
```

---

### 9.3 Register Device

```
POST /api/v1/sync/devices
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "device_id": "unique-device-id",
  "platform": "android",
  "app_version": "1.0.0",
  "device_name": "Samsung Galaxy S23",
  "os_version": "Android 14"
}
```

**Response (201):** Device registered

---

### 9.4 List Registered Devices

```
GET /api/v1/sync/devices
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):** List of own registered devices

---

### 9.5 Revoke Device

```
DELETE /api/v1/sync/devices/:id
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):** Device deactivated — its sessions are revoked.

---

## 9a. Activities Endpoints

Daily activity log (Handoff module #9 — Daily Progress Reports).

### 9a.1 List Activities

```
GET /api/v1/activities
```

**Query Parameters:** `intern_id` (intern_profiles.id), `date_from`, `date_to`, `page`, `limit`

**Response (200):** Paginated activity records

---

### 9a.2 Create Activity

```
POST /api/v1/activities
```

**Request:**
```json
{
  "date": "2026-12-12",
  "description": "Assisted with client database migration",
  "hours_spent": 6.5
}
```

Interns create for themselves; supervisors/coordinators may pass `intern_id` to log on behalf.

**Response (201):** Created activity

---

### 9a.3 Update Activity

```
PUT /api/v1/activities/:id
```

**Request:** `date`, `description`, `hours_spent`, `supervisor_notes` (supervisor-only field)

**Response (200):** Updated activity

---

## 9b. Evaluations Endpoints

Performance evaluations (Handoff module #10).

### 9b.1 List Evaluations

```
GET /api/v1/evaluations
```

**Query Parameters:** `intern_id` (intern_profiles.id), `evaluation_period`

**Response (200):** List of evaluations

---

### 9b.2 Create Evaluation (Supervisor)

```
POST /api/v1/evaluations
```

**Request:**
```json
{
  "intern_id": "uuid-intern-profile",
  "evaluation_period": "250_hours",
  "knowledge_score": 88.5,
  "skills_score": 92.0,
  "overall_score": 90.2,
  "comments": "Strong performance on backend tasks"
}
```

**Note:** scores are RAW values — the official score scale and 1–5 rating conversion are UNRESOLVED. Rating fields remain null until policy confirms the conversion.

**Response (201):** Created evaluation

---

### 9b.3 Get Evaluation

```
GET /api/v1/evaluations/:id
```

**Response (200):** Evaluation object

---

## 9c. Requirements Checklist Endpoints

Pre/during/post-OJT requirements tracking (FR-DOC-001..006).

### 9c.1 List Requirements

```
GET /api/v1/requirements
```

**Query Parameters:** `intern_id` (intern_profiles.id), `requirement_type` (`pre_ojt|during_ojt|post_ojt|checkpoint`), `status`

**Response (200):** List of checklist items

---

### 9c.2 Create Requirement (Coordinator/Admin)

```
POST /api/v1/requirements
```

**Request:**
```json
{
  "intern_id": "uuid-intern-profile",
  "requirement_type": "pre_ojt",
  "requirement_name": "Resume",
  "due_date": "2026-01-10"
}
```

**Response (201):** Created checklist item

---

### 9c.3 Update Requirement

```
PUT /api/v1/requirements/:id
```

**Request:** `requirement_name`, `description`, `due_date`, `status`, `document_id`

**Response (200):** Updated item

---

### 9c.4 Review Requirement Submission (Supervisor/Coordinator)

```
POST /api/v1/requirements/:id/review
```

**Request:**
```json
{ "action": "approve|reject", "comments": "Document verified" }
```

**Response (200):** Updated item

---

## 9d. Notifications Endpoints (MVP: in-app)

### 9d.1 List Notifications

```
GET /api/v1/notifications
```

**Query Parameters:** `unread_only`, `type`, `page`, `limit`

**Response (200):** Paginated notifications for current user

---

### 9d.2 Unread Count

```
GET /api/v1/notifications/unread-count
```

**Response (200):**
```json
{ "success": true, "data": { "count": 3 } }
```

---

### 9d.3 Mark Read

```
POST /api/v1/notifications/:id/read
POST /api/v1/notifications/read-all
```

**Response (200):** Updated notification / `{ "success": true }`

---

## 9e. Audit Log Endpoints (Admin Only)

### 9e.1 List Audit Logs

```
GET /api/v1/audit-logs
```

**Query Parameters:** `user_id`, `action`, `entity_type`, `entity_id`, `date_from`, `date_to`, `page`, `limit`

**Response (200):** Paginated audit entries — sensitive-action trail (FR-SEC-010).

---

## 9f. Checkpoint Endpoints

### 9f.1 Checkpoint Status

```
GET /api/v1/checkpoints
```

**Query Parameters:** `intern_id` (intern_profiles.id)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "intern_id": "uuid",
    "verified_hours": 247.5,
    "next_checkpoint_hours": 250,
    "checkpoints": [
      { "hours": 250, "status": "in_progress", "requirements_pending": 2 }
    ]
  }
}
```

**Note:** checkpoint hour targets beyond 250 are UNRESOLVED (Q-008) — the endpoint returns configured targets only.

---

## 9g. Infrastructure Endpoints

> Infrastructure endpoints are NOT business endpoints — they carry no role/permission semantics and are exempt from RBAC. They still use the standard `ApiResponse` envelope.

### 9g.1 Health Check

```
GET /api/v1/health
```

**Authentication:** None — public liveness/readiness probe.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "ojt-dtr-system",
    "environment": "development",
    "timestamp": "2026-12-12T14:40:01.686Z",
    "uptime_seconds": 4
  }
}
```

**Fields:**
- `status` - Always `"ok"` when the process is serving requests.
- `service` - Application name.
- `environment` - `NODE_ENV` value (`development`/`production`).
- `timestamp` - Server time, ISO 8601 UTC.
- `uptime_seconds` - Seconds since process start.

**Security note:** this endpoint exposes NO secrets, credentials, environment variables, stack traces, or internal topology. Do not add sensitive fields to it.

---

## 10. Error Codes

| Code | Description |
|------|-------------|
| `AUTH_REQUIRED` | Authentication token missing or invalid |
| `TOKEN_EXPIRED` | Access/refresh token expired |
| `SESSION_REVOKED` | Session was revoked (logout, password change, device revoke) |
| `ACCOUNT_LOCKED` | Account temporarily locked after failed attempts |
| `EMAIL_NOT_VERIFIED` | Action requires verified email |
| `INVITATION_INVALID` | Invitation token invalid, expired, or already used |
| `FORBIDDEN` | Insufficient permissions |
| `NOT_FOUND` | Resource not found |
| `VALIDATION_ERROR` | Request validation failed |
| `DUPLICATE_ENTRY` | Duplicate record (e.g., active shift exists) |
| `CONFLICT` | Sync conflict detected |
| `OVERLAP_CONFLICT` | Attendance shift overlaps an existing shift for the intern |
| `POLICY_VIOLATION` | Business rule violation |
| `POLICY_UNRESOLVED` | Required policy not configured (official rules pending) |
| `IMMUTABLE_RECORD` | Verified record cannot be modified directly |
| `RATE_LIMITED` | Too many requests |
| `INTERNAL_ERROR` | Server error |

---

## 11. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial API contract draft |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Audit corrections: auth transport docs, naming convention, ID semantics, in_progress status, missing endpoints (activities, evaluations, requirements, notifications, audit, checkpoints, sessions, invitations, org CRUD), work_date params, adjustment review endpoints, error codes |
| 1.1.1 | 2026-12-12 | Devin (Phase 2.2.1.1) | Added §9g Infrastructure Endpoints — documented GET /api/v1/health (public, ApiResponse envelope, snake_case fields, no sensitive data) |
