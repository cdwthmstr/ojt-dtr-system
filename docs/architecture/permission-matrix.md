# User-Role & Permission Matrix

> **Document Status:** Phase 1.1.1 — Corrected after Final Review
> **Source:** DTR System §4, Developer Handoff §2
> **Last Updated:** 2026-12-12

---

## 1. Role Definitions

| Role | Code | Description | Access Level |
|------|------|-------------|--------------|
| **System Administrator** | `admin` | Organization settings, accounts, roles, permissions, system configuration | Full system access |
| **OJT Coordinator** | `coordinator` | Interns, batches, requirements, attendance monitoring, reports, authorized policy configuration | Organization-wide management |
| **On-site Supervisor** | `supervisor` | Assigned interns, attendance review, verification/rejection, correction review, evaluations | Assigned interns only |
| **Intern / Student** | `intern` | Own attendance, activities, documents, progress, correction requests | Own records only |

---

## 2. Permission Matrix

### 2.1 Authentication & Profile

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| Login (Google) | ✅ | ✅ | ✅ | ✅ |
| Login (Password) | ✅ | ✅ | ✅ | ✅ |
| View own profile | ✅ | ✅ | ✅ | ✅ |
| Edit own profile | ✅ | ✅ | ✅ | ✅ |
| Change password | ✅ | ✅ | ✅ | ✅ |
| Link Google account | ✅ | ✅ | ✅ | ✅ |
| View other users' profiles | ✅ All | ✅ Org | ✅ Assigned | ❌ |

### 2.2 User Management

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| Create user accounts | ✅ | ❌ | ❌ | ❌ |
| Invite users | ✅ | ❌ | ❌ | ❌ |
| Edit user roles | ✅ | ❌ | ❌ | ❌ |
| Deactivate users | ✅ | ❌ | ❌ | ❌ |
| View all users | ✅ | ✅ Org | ✅ Assigned | ❌ |
| Assign roles to users | ✅ | ❌ | ❌ | ❌ |

### 2.3 Organization Structure

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| Create departments | ✅ | ❌ | ❌ | ❌ |
| Edit departments | ✅ | ❌ | ❌ | ❌ |
| Create internship sites | ✅ | ❌ | ❌ | ❌ |
| Edit internship sites | ✅ | ❌ | ❌ | ❌ |
| Create batches | ✅ | ✅ | ❌ | ❌ |
| Edit batches | ✅ | ✅ | ❌ | ❌ |
| Assign interns to batches | ✅ | ✅ | ❌ | ❌ |
| Assign supervisors to interns | ✅ | ✅ | ❌ | ❌ |
| View departments | ✅ | ✅ | ✅ | ✅ |
| View sites | ✅ | ✅ | ✅ | ✅ |
| View batches | ✅ | ✅ | ✅ Assigned | ✅ Own |

### 2.4 DTR Attendance Recording

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| Record own Time In | ✅ | ✅ | ✅ | ✅ |
| Record own Time Out | ✅ | ✅ | ✅ | ✅ |
| Add break duration | ✅ | ✅ | ✅ | ✅ |
| Add shift notes | ✅ | ✅ | ✅ | ✅ |
| View own attendance | ✅ | ✅ | ✅ | ✅ |
| View others' attendance | ✅ All | ✅ Org | ✅ Assigned | ❌ |
| Manual entry (own) | ✅ | ✅ | ✅ | ✅ With reason |
| Manual entry (others) | ✅ | ❌ | ❌ | ❌ |
| Edit verified records | ❌ | ❌ | ❌ | ❌ |
| Request correction | ✅ | ✅ | ✅ | ✅ Own |
| Delete attendance | ❌ | ❌ | ❌ | ❌ (void only) |

### 2.5 Verification & Approvals

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| Verify attendance | ✅ | ✅ | ✅ Assigned | ❌ |
| Reject attendance | ✅ | ✅ | ✅ Assigned | ❌ |
| Request clarification | ✅ | ✅ | ✅ Assigned | ✅ Own |
| Review adjustments | ✅ | ✅ | ✅ Assigned | ❌ |
| Approve corrections | ✅ | ✅ | ✅ Assigned | ❌ |
| Self-verify attendance | ❌ | ❌ | ❌ | ❌ |

### 2.6 Policy Management

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| View policies | ✅ | ✅ | ✅ | ❌ |
| Create policies | ✅ | ✅ | ❌ | ❌ |
| Edit policies | ✅ | ✅ Authorized | ❌ | ❌ |
| Set effective dates | ✅ | ✅ | ❌ | ❌ |
| View policy history | ✅ | ✅ | ✅ | ❌ |
| Configure daily limit | ✅ | ✅ | ❌ | ❌ |
| Configure overtime rules | ✅ | ✅ | ❌ | ❌ |
| Configure lateness rules | ✅ | ✅ | ❌ | ❌ |

### 2.7 Documents & Requirements

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| Upload documents (own) | ✅ | ✅ | ✅ | ✅ |
| View own documents | ✅ | ✅ | ✅ | ✅ |
| View others' documents | ✅ All | ✅ Org | ✅ Assigned | ❌ |
| Approve documents | ✅ | ✅ | ✅ Assigned | ❌ |
| Reject documents | ✅ | ✅ | ✅ Assigned | ❌ |
| Manage requirements checklist | ✅ | ✅ | ❌ | ❌ |
| Track submission deadlines | ✅ | ✅ | ❌ | ✅ Own |

### 2.8 Reports & Exports

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| Generate individual DTR | ✅ | ✅ | ✅ Assigned | ✅ Own |
| Generate batch reports | ✅ | ✅ | ❌ | ❌ |
| Export PDF/CSV | ✅ | ✅ | ✅ Assigned | ✅ Own |
| View audit logs | ✅ | ✅ | ❌ | ❌ |
| View correction history | ✅ | ✅ | ✅ Assigned | ✅ Own |

### 2.9 System Administration

| Action | Admin | Coordinator | Supervisor | Intern |
|--------|-------|-------------|------------|--------|
| System configuration | ✅ | ❌ | ❌ | ❌ |
| Manage API keys | ✅ | ❌ | ❌ | ❌ |
| View system logs | ✅ | ❌ | ❌ | ❌ |
| Backup/restore | ✅ | ❌ | ❌ | ❌ |
| Manage file storage | ✅ | ❌ | ❌ | ❌ |

---

## 3. Permission Enforcement Rules

### 3.1 Backend Enforcement (Critical)

All permissions MUST be enforced at the **backend API level**, not just hidden in UI:

```typescript
// Example middleware structure (conceptual)
requireRole(['admin', 'coordinator'])
requirePermission('attendance.verify')
requireOwnership('attendance.record', 'internId')
requireAssignment('supervisor.interns', 'internId')
```

### 3.2 Data Scoping Rules

| Role | Data Scope | Implementation |
|------|------------|----------------|
| Admin | All data | No additional filters |
| Coordinator | Organization-wide | Filter by `organization_id` |
| Supervisor | Assigned interns only | Filter by `supervisor_id = currentUser.id` |
| Intern | Own records only | Filter by `intern_id = currentUser.id` |

### 3.3 Special Rules

1. **No Self-Verification:** A user cannot verify their own attendance record, regardless of role.
2. **Supervisor Assignment:** Supervisors can only verify interns explicitly assigned to them.
3. **Verified Immutability:** Once verified, attendance records cannot be edited through ordinary operations.
4. **Correction Workflow:** All corrections require reason, actor, timestamp, and review.
5. **Offline Limits:** Offline actions are limited to attendance capture; approvals require online validation.

---

## 4. API Permission Mapping

> All paths are under `/api/v1`. `intern_id` = `intern_profiles.id`; `user_id` = `users.id`.

| Endpoint Pattern | Required Permission | Data Scope |
|-----------------|---------------------|------------|
| `GET /api/v1/attendance` | `attendance.read` | Role-based |
| `GET /api/v1/attendance/active` | `attendance.read` | Own only |
| `POST /api/v1/attendance/time-in` | `attendance.create` | Own only |
| `POST /api/v1/attendance/time-out` | `attendance.update` | Own only |
| `POST /api/v1/attendance/break` | `attendance.update` | Own only |
| `GET /api/v1/attendance/pending` | `attendance.verify` | Assigned only |
| `POST /api/v1/attendance/:id/verify` | `attendance.verify` | Assigned only |
| `POST /api/v1/attendance/:id/adjustments` | `attendance.correct` | Own or assigned |
| `GET /api/v1/attendance/adjustments` | `attendance.read` | Role-based |
| `POST /api/v1/attendance/adjustments/:id/review` | `attendance.verify` | Assigned only |
| `GET /api/v1/attendance/:id/events` | `attendance.read` | Role-based |
| `GET /api/v1/users` | `user.read` | Role-based |
| `POST /api/v1/users` | `user.create` | Admin only |
| `POST /api/v1/users/invitations` | `user.invite` | Admin only |
| `PUT /api/v1/users/:id/role` | `user.role.update` | Admin only |
| `PUT /api/v1/users/:id/roles` | `user.role.update` | Admin only |
| `GET /api/v1/organization/*` | `org.read` | Role-based |
| `POST/PUT /api/v1/organization/*` | `org.manage` | Admin; batches also Coordinator |
| `GET /api/v1/policies` | `policy.read` | All authenticated |
| `PUT /api/v1/policies/:id` | `policy.update` | Admin/Coordinator |
| `GET /api/v1/reports/*` | `report.read` | Role-based |
| `POST /api/v1/documents` | `document.upload` | Own or assigned |
| `GET /api/v1/documents` | `document.read` | Own; supervisor/coordinator scoped to assignments |
| `GET /api/v1/documents/:id` | `document.read` | Own; supervisor/coordinator scoped to assignments |
| `GET /api/v1/documents/:id/download` | `document.read` | Same scope as metadata read; signed URL, no permanent link |
| `POST /api/v1/documents/:id/review` | `document.review` | Assigned only |
| `DELETE /api/v1/documents/:id` | `document.delete` | Document owner (uploader) or Admin only — per REST §7.6; soft delete |
| `GET/POST/PUT /api/v1/activities` | `activity.manage` | Own; supervisor logs for assigned |
| `GET/POST /api/v1/evaluations` | `evaluation.manage` | Supervisor → assigned; intern read own |
| `GET/POST/PUT /api/v1/requirements` | `requirement.manage` | Coordinator/Admin; intern read own |
| `GET /api/v1/notifications*` | `notification.read` | Own only |
| `GET /api/v1/audit-logs` | `audit.read` | Admin only |
| `GET/POST/DELETE /api/v1/sync/devices` | `device.manage` | Own only |

---

## 5. Role Transition Rules

| Transition | Allowed | Conditions |
|------------|---------|------------|
| Intern → Supervisor | ✅ | Promotion by Admin |
| Intern → Coordinator | ✅ | Promotion by Admin |
| Supervisor → Coordinator | ✅ | Promotion by Admin |
| Any → Admin | ✅ | Admin-only action |
| Role downgrade | ✅ | Admin approval required |
| Role removal | ✅ | Admin approval required |

**Note:** Role changes should be logged in audit trail with reason and approver.

---

## 6. Open Questions

| # | Question | Impact | Status |
|---|----------|--------|--------|
| 1 | Can coordinators verify attendance or only review? | Permission scope | ❓ Needs clarification |
| 2 | Can interns view supervisor notes on their records? | Visibility | ❓ Needs clarification |
| 3 | Are there department-level coordinators? | Role granularity | ❓ Needs clarification |
| 4 | Can supervisors be interns in other batches? | Edge case | ❓ Needs clarification |
| 5 | What happens to attendance when supervisor is unassigned? | Workflow | ❓ Needs clarification |

---

## 7. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial matrix from canonical docs |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Fixed section numbering, standardized /api/v1 paths, aligned endpoint names with API contract, added permission rows for new modules |
| 1.1.1 | 2026-12-12 | Devin (Phase 1.1.1) | Added document read/download/delete permission rows per REST §7 (least privilege; delete = owner/admin only) |
