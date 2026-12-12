# Functional & Non-Functional Requirements Specification

> **Document Status:** Phase 1.1 — Corrected after Validation Audit
> **Source:** OJT Cheatsheet, DTR System, Developer Handoff & Setup Guide (Notion)
> **Last Updated:** 2026-12-12
> **Authority:** Official school/company documents control real OJT requirements. This document captures intended system behavior from canonical Notion pages.

---

## 1. System Overview

**System Name:** OJT Management Platform (OJT-DTR-System)
**Organization:** MPDO Angat
**Deployment Model:** Single-organization, multi-department
**Primary Users:** Interns, On-site Supervisors, OJT Coordinators, System Administrators

### 1.1 Purpose

Build a reliable digital DTR (Daily Time Record) and shift-recording module for interns, supervisors, and OJT coordinators. The system must make attendance recording, hour computation, review, correction, and reporting easier while preserving a trustworthy audit trail.

### 1.2 Scope

**In Scope:**
- Digital attendance recording (Time In/Time Out)
- Break tracking and shift notes
- Supervisor verification and rejection workflow
- Correction requests with audit trail
- Hour computation and hour ledger
- Document submission and requirements tracking
- 250-hour checkpoint management
- Performance evaluations
- PDF/CSV exports
- Offline-first Android attendance capture
- Role-based access control (RBAC)
- Audit logging

**Out of Scope (Initial Release):**
- Microservices architecture
- Multi-organization support
- Real-time notifications (push/email)
- Integration with external timekeeping systems
- Automated payroll processing
- Mobile apps for iOS (Android only for initial release)

---

## 2. Functional Requirements

### 2.1 Authentication & Authorization

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-AUTH-001 | Support Google sign-in using OpenID Connect | Must | Handoff §8 |
| FR-AUTH-002 | Support username/password login for admin-created accounts | Must | Handoff §8 |
| FR-AUTH-003 | Both auth methods must resolve to one internal user identity | Must | Handoff §8 |
| FR-AUTH-004 | Verify Google ID tokens on backend (issuer, audience, expiry, email) | Must | Handoff §8 |
| FR-AUTH-005 | Hash passwords using Argon2id | Must | Handoff §8 |
| FR-AUTH-006 | Use secure session/refresh-token handling | Must | Handoff §8 |
| FR-AUTH-007 | Use HttpOnly, Secure, SameSite cookies for web sessions | Must | Handoff §8 |
| FR-AUTH-008 | Use secure device storage for mobile secrets | Must | Handoff §8 |
| FR-AUTH-009 | Enforce account status, roles, permissions on every protected endpoint | Must | Handoff §8 |
| FR-AUTH-010 | Google login does not automatically grant role | Must | Handoff §8 |
| FR-AUTH-011 | Provide invitation, password reset, account recovery flows | Should | Handoff §8 |
| FR-AUTH-012 | Safe account linking — do not merge accounts solely on unverified email match | Must | Handoff §8 |

### 2.2 User & Role Management

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-USER-001 | System Admin can manage organization settings | Must | Handoff §2 |
| FR-USER-002 | System Admin can manage accounts, roles, permissions | Must | Handoff §2 |
| FR-USER-003 | OJT Coordinator can manage interns, batches, requirements | Must | Handoff §2 |
| FR-USER-004 | On-site Supervisor can view assigned interns only | Must | DTR §4 |
| FR-USER-005 | Intern can access only own attendance, activities, documents | Must | DTR §4 |
| FR-USER-006 | Backend enforces all permissions (not just UI hiding) | Must | DTR §4 |
| FR-USER-007 | Users cannot verify their own attendance | Must | DTR §4 |
| FR-USER-008 | Supervisors can only verify assigned interns | Must | DTR §4 |

### 2.3 Organization Structure

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-ORG-001 | Support multiple departments within organization | Must | Handoff §2 |
| FR-ORG-002 | Support multiple internship batches | Must | Handoff §2 |
| FR-ORG-003 | Support multiple internship sites | Must | Handoff §2 |
| FR-ORG-004 | Support supervisor assignment to interns | Must | Handoff §2 |
| FR-ORG-005 | Support coordinator assignment to batches | Must | Handoff §2 |

### 2.4 DTR Attendance Recording

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-DTR-001 | Intern can record Time In | Must | DTR §5 |
| FR-DTR-002 | Intern can record Time Out & Save | Must | DTR §5 |
| FR-DTR-003 | Intern can add break duration or break events | Must | DTR §5 |
| FR-DTR-004 | Intern can add shift notes/tasks | Should | DTR §5 |
| FR-DTR-005 | System displays live elapsed-time counter after Time In | Must | DTR §5 |
| FR-DTR-006 | System prevents multiple simultaneous shifts | Must | DTR §5 |
| FR-DTR-007 | Manual Entry / Edit for missed punches or corrections | Must | DTR §5 |
| FR-DTR-008 | Manual entry requires reason | Must | DTR §5 |
| FR-DTR-009 | Manual entry records submitting user and timestamp | Must | DTR §5 |
| FR-DTR-010 | Manual entry preserves original values and change history | Must | DTR §5 |
| FR-DTR-011 | Manual entry routes for supervisor/coordinator review | Must | DTR §5 |
| FR-DTR-012 | Users cannot edit verified records directly | Must | DTR §5 |
| FR-DTR-013 | Display summary cards: Net Hours, Regular Hours, Overtime, Shifts | Must | DTR §5 |
| FR-DTR-014 | Display recorded shifts table with all required columns | Must | DTR §5 |
| FR-DTR-015 | No Delete All functionality for interns | Must | DTR §5 |
| FR-DTR-016 | Deletion handled through void/correction workflows | Must | DTR §5 |

### 2.5 Attendance Calculation

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-CALC-001 | Calculate raw attendance interval (Time Out - Time In) | Must | DTR §6 |
| FR-CALC-002 | Calculate break duration per approved policy | Must | DTR §6 |
| FR-CALC-003 | Calculate net duration (raw - break) | Must | DTR §6 |
| FR-CALC-004 | Classify regular hours per policy | Must | DTR §6 |
| FR-CALC-005 | Classify overtime hours per policy | Must | DTR §6 |
| FR-CALC-006 | Track verified rendered hours separately | Must | DTR §6 |
| FR-CALC-007 | Retain policy version used for each calculation | Must | DTR §7 |
| FR-CALC-008 | Hours derived from transactions, not user-editable totals | Must | DTR §6 |

### 2.6 Verification & Corrections

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-VER-001 | Supervisor can view assigned interns' attendance | Must | DTR §4 |
| FR-VER-002 | Supervisor can verify attendance records | Must | DTR §4 |
| FR-VER-003 | Supervisor can reject attendance records | Must | DTR §4 |
| FR-VER-004 | Supervisor can request clarification | Should | DTR §4 |
| FR-VER-005 | Supervisor can review adjustments | Must | DTR §4 |
| FR-VER-006 | Every verification/rejection records responsible supervisor and time | Must | DTR §11 |
| FR-VER-007 | Corrections require reason, actor, timestamp, review history | Must | DTR §11 |
| FR-VER-008 | Verified records are immutable through ordinary edits | Must | DTR §11 |

### 2.7 Policy Management

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-POL-001 | Configurable daily regular-hours limit | Must | DTR §7 |
| FR-POL-002 | Configurable maximum daily/weekly hours | Should | DTR §7 |
| FR-POL-003 | Configurable work schedule and allowed workdays | Should | DTR §7 |
| FR-POL-004 | Configurable break treatment | Should | DTR §7 |
| FR-POL-005 | Configurable overtime eligibility and approval | Should | DTR §7 |
| FR-POL-006 | Configurable lateness and deduction rules | Should | DTR §7 |
| FR-POL-007 | Configurable holiday/weekend rules | Should | DTR §7 |
| FR-POL-008 | Configurable required verification steps | Should | DTR §7 |
| FR-POL-009 | Configurable total internship-hour target | Should | DTR §7 |
| FR-POL-010 | Configurable reporting checkpoints (e.g., 250 hours) | Must | DTR §7 |
| FR-POL-011 | Policies support effective dates and version history | Must | DTR §7 |
| FR-POL-012 | Authorized admins/coordinators control policy settings | Must | DTR §7 |

### 2.8 Offline-First (Android)

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-OFF-001 | Record Time In/Time Out offline | Must | DTR §8 |
| FR-OFF-002 | Save locally in SQLite before showing success | Must | DTR §8 |
| FR-OFF-003 | Place events in persistent sync queue | Must | DTR §8 |
| FR-OFF-004 | Preserve queued records through app restart | Must | DTR §8 |
| FR-OFF-005 | Display sync status (Locally saved, Pending sync, etc.) | Must | DTR §8 |
| FR-OFF-006 | Use unique client event IDs for idempotency | Must | DTR §8 |
| FR-OFF-007 | Record device timestamp and server receipt time separately | Must | DTR §8 |
| FR-OFF-008 | Do not trust device clock as sole proof | Must | DTR §8 |
| FR-OFF-009 | Do not auto-approve on sync success | Must | DTR §8 |
| FR-OFF-010 | Do not silently overwrite conflicts | Must | DTR §8 |
| FR-OFF-011 | First-time Google auth requires internet | Must | DTR §8 |
| FR-OFF-012 | Previously authenticated users may have limited offline access | Should | DTR §8 |

### 2.9 Documents & Requirements

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-DOC-001 | Track pre-OJT requirements checklist | Must | Cheatsheet §1 |
| FR-DOC-002 | Support document upload (Resume, Cover Letter, etc.) | Must | Cheatsheet §1 |
| FR-DOC-003 | Track submission status and deadlines | Must | Cheatsheet §1 |
| FR-DOC-004 | Support 250-hour checkpoint documents | Must | Cheatsheet §3 |
| FR-DOC-005 | Support performance evaluation forms | Must | Cheatsheet §3 |
| FR-DOC-006 | Support post-OJT requirements (reports, certificates) | Must | Cheatsheet §4 |
| FR-DOC-007 | Keep digital and physical copies reminder | Should | Cheatsheet §6 |

### 2.10 Reports & Exports

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-REP-001 | Generate individual intern DTR | Must | DTR §10 |
| FR-REP-002 | Generate date-range timesheet | Must | DTR §10 |
| FR-REP-003 | Generate daily attendance sheet | Must | DTR §10 |
| FR-REP-004 | Generate regular/overtime breakdown | Must | DTR §10 |
| FR-REP-005 | Generate pending/unverified attendance report | Must | DTR §10 |
| FR-REP-006 | Generate supervisor verification report | Must | DTR §10 |
| FR-REP-007 | Generate batch/department attendance summary | Must | DTR §10 |
| FR-REP-008 | Export to PDF and CSV formats | Must | DTR §10 |
| FR-REP-009 | Include intern, site, period, generated date, verification status | Must | DTR §10 |
| FR-REP-010 | Support official school-required templates (configurable) | Should | DTR §10 |

### 2.11 Audit & Security

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-SEC-001 | Backend-enforced role and organization access | Must | DTR §11 |
| FR-SEC-002 | Interns access only own attendance | Must | DTR §11 |
| FR-SEC-003 | Supervisors access only assigned interns | Must | DTR §11 |
| FR-SEC-004 | Verified records immutable through ordinary edits | Must | DTR §11 |
| FR-SEC-005 | Corrections require reason, actor, timestamp, review history | Must | DTR §11 |
| FR-SEC-006 | Every verification/rejection records supervisor and time | Must | DTR §11 |
| FR-SEC-007 | No silent deletion or modification of attendance history | Must | DTR §11 |
| FR-SEC-008 | Secure password hashing and protected sessions | Must | DTR §11 |
| FR-SEC-009 | Validate all API inputs | Must | DTR §11 |
| FR-SEC-010 | Keep audit logs for sensitive actions | Must | DTR §11 |
| FR-SEC-011 | Protect document exports and uploaded files | Must | DTR §11 |

### 2.12 Activities & Progress Reports

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-ACT-001 | Interns can log daily activities with date, description, hours | Must | Handoff §2 module 9 |
| FR-ACT-002 | Supervisors can add notes to intern activities | Should | Handoff §2 module 9 |
| FR-ACT-003 | Activities feed weekly progress/DPR submissions | Should | Cheatsheet §2 |

### 2.13 Evaluations & Checkpoints

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-EVAL-001 | Supervisors can create performance evaluations for assigned interns | Must | Handoff §2 module 10 |
| FR-EVAL-002 | Store raw evaluation scores; rating conversion pending official scale | Must | Cheatsheet §3 + Phase 1.1 decision |
| FR-EVAL-003 | Interns can view own evaluations | Must | Handoff §2 module 10 |
| FR-EVAL-004 | System detects verified-hour checkpoints (e.g., 250h) and generates requirements checklist | Must | Cheatsheet §3 + DTR §7 |

### 2.14 Notifications (MVP: in-app)

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-NOTIF-001 | In-app notification center for verification results, rejections, deadlines, checkpoints | Must | Handoff §2 module 12 (MVP scope decision) |
| FR-NOTIF-002 | Unread-count badge and mark-as-read | Must | Derived |
| FR-NOTIF-003 | Push notifications | Could | Deferred — future enhancement (PD-005) |

---

## 3. Non-Functional Requirements

### 3.1 Performance

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR-PERF-001 | API response time for attendance queries | < 500ms (p95) | Derived |
| NFR-PERF-002 | Dashboard load time | < 2s | Derived |
| NFR-PERF-003 | Offline sync queue processing | < 5s per event | Derived |
| NFR-PERF-004 | Support concurrent users | 100+ simultaneous | Derived |
| NFR-PERF-005 | Database query optimization for hour calculations | < 1s for monthly reports | Derived |

### 3.2 Reliability & Availability

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR-REL-001 | System uptime | 99.5% | Derived |
| NFR-REL-002 | Data durability | No data loss on sync | DTR §8 |
| NFR-REL-003 | Offline queue persistence | Survive app restart | DTR §8 |
| NFR-REL-004 | Conflict resolution | No silent overwrites | DTR §8 |
| NFR-REL-005 | Backup frequency | Daily automated | Derived |

### 3.3 Security

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR-SEC-001 | Password hashing | Argon2id | Handoff §3 |
| NFR-SEC-002 | Session management | Secure tokens, HttpOnly cookies | Handoff §8 |
| NFR-SEC-003 | API authentication | JWT or session-based | Derived |
| NFR-SEC-004 | Input validation | All endpoints | DTR §11 |
| NFR-SEC-005 | SQL injection prevention | Parameterized queries | Derived |
| NFR-SEC-006 | XSS prevention | Output encoding | Derived |
| NFR-SEC-007 | CSRF protection | Tokens for web | Derived |
| NFR-SEC-008 | Audit trail | Immutable logs | DTR §11 |
| NFR-SEC-009 | Secrets management | No secrets in code | Handoff §7 |
| NFR-SEC-010 | HTTPS enforcement | Production only | Handoff §7 |

### 3.4 Usability

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR-USE-001 | Mobile-first design for Android | Responsive | DTR §2 |
| NFR-USE-002 | Web responsive design | Desktop + tablet | Derived |
| NFR-USE-003 | Offline status visibility | Clear indicators | DTR §8 |
| NFR-USE-004 | Error messages | User-friendly | Derived |
| NFR-USE-005 | Loading states | Skeleton/spinner | Derived |

### 3.5 Maintainability

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR-MAINT-001 | Code documentation | JSDoc/TSDoc | Derived |
| NFR-MAINT-002 | Test coverage | > 80% for business logic | Derived |
| NFR-MAINT-003 | Modular architecture | Clear separation | Handoff §3 |
| NFR-MAINT-004 | Database migrations | Version-controlled | Handoff §6 |
| NFR-MAINT-005 | API versioning | /v1/ prefix | Derived |

### 3.6 Scalability

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR-SCAL-001 | Support growth to 1000+ interns | Architecture | Derived |
| NFR-SCAL-002 | Database partitioning ready | Design | Derived |
| NFR-SCAL-003 | Stateless API design | Horizontal scaling | Derived |
| NFR-SCAL-004 | Caching strategy | Redis optional | Derived |

### 3.7 Compatibility

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR-COMP-001 | Android version support | Android 8.0+ | Derived |
| NFR-COMP-002 | Web browsers | Chrome, Firefox, Safari, Edge (latest 2 versions) | Derived |
| NFR-COMP-003 | Node.js version | LTS (18+) | Handoff §4 |
| NFR-COMP-004 | PostgreSQL version | 14+ | Derived |

---

## 4. Constraints & Assumptions

### 4.1 Technical Constraints

- **Single organization:** MPDO Angat only (no multi-tenant)
- **Modular monolith:** No microservices for first release
- **npm workspaces:** Monorepo structure required
- **TypeScript:** Required across all workspaces
- **PostgreSQL:** Central database (not MySQL/SQLite for server)
- **Expo:** Required for Android app (not bare React Native)

### 4.2 Business Constraints

- **Official policies unknown:** Attendance rules (lateness, breaks, overtime) require adviser confirmation
- **No invented rules:** Do not hardcode unresolved policies
- **Audit-first:** All sensitive actions must be logged
- **Offline-first:** Android must work without internet for attendance capture

### 4.3 Assumptions

- Single organization deployment (MPDO Angat)
- All authorized roles access both web and Android
- Permissions, not platform, determine features
- Backend is authority for calculations and verification
- Official school/company forms are authoritative for OJT rules
- Development environment: Windows machine
- GitHub for source control

---

## 5. Traceability Matrix

| Requirement Category | Source Document | Coverage |
|---------------------|-----------------|----------|
| Authentication | Handoff §8 | Complete |
| User Management | Handoff §2, DTR §4 | Complete |
| DTR Recording | DTR §5 | Complete |
| Calculations | DTR §6 | Complete |
| Verification | DTR §4, §11 | Complete |
| Policies | DTR §7 | Complete (configurable) |
| Offline | DTR §8, Handoff §9 | Complete |
| Documents | Cheatsheet §1-4 | Complete |
| Reports | DTR §10 | Complete |
| Security | DTR §11, Handoff §7-8 | Complete |

---

## 6. Open Policy Questions (Require Confirmation)

> ⚠️ **CRITICAL:** These items are transcribed from supplied materials but NOT independently verified. Do not implement as fixed rules until confirmed with adviser/company.

| # | Question | Impact | Status |
|---|----------|--------|--------|
| 1 | Is 8 hours = presence time or net working time? | Calculation logic | ❓ Unresolved |
| 2 | How should breaks be recorded and deducted? | Calculation logic | ❓ Unresolved |
| 3 | Exact lateness deduction formula (all intervals)? | Calculation logic | ❓ Unresolved |
| 4 | Are weekend/holiday shifts allowed with approval? | Policy rules | ❓ Unresolved |
| 5 | How is overtime approved and classified? | Workflow | ❓ Unresolved |
| 6 | Do interns record attendance or does company provide data? | Data source | ❓ Unresolved |
| 7 | Official DTR template and signature requirements? | Export format | ❓ Unresolved |
| 8 | Total internship-hour target per batch? | Reporting | ❓ Unresolved |

**Action Required:** Obtain official clarification before implementing attendance calculations.

---

## 7. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial draft from canonical docs |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Audit corrections: added FR-ACT, FR-EVAL, FR-NOTIF (notifications, activities, evaluations modules) |
