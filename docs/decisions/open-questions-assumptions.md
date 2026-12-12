# Open Questions, Assumptions & Decision Register

> **Document Status:** Phase 1.1.1 — Corrected after Final Review
> **Source:** All canonical Notion documents
> **Last Updated:** 2026-12-12
> **Purpose:** Track unresolved questions, assumptions, and architecture decisions

---

## 1. Open Questions Register

### 1.1 Critical Policy Questions (BLOCKING)

| # | Question | Impact | Owner | Status | Deadline |
|---|----------|--------|-------|--------|----------|
| Q-001 | Is the official daily limit 8 hours of **net working time** or **presence time**? | Affects hour calculation logic | Adviser | ❓ Open | Before Phase 4 |
| Q-002 | How should **breaks** be recorded and deducted? | Affects attendance calculation | Adviser | ❓ Open | Before Phase 4 |
| Q-003 | What is the **exact lateness deduction formula** including all intervals? | Affects calculation rules | Adviser | ❓ Open | Before Phase 4 |
| Q-004 | Are **weekend/holiday shifts** ever allowed with written approval? | Affects policy rules | Adviser | ❓ Open | Before Phase 4 |
| Q-005 | How is **overtime approved and classified**? | Affects workflow and calculation | Adviser/Company | ❓ Open | Before Phase 4 |
| Q-006 | Do interns **record their own attendance** or does company provide/import timekeeping data? | Affects data source and workflow | Company | ❓ Open | Before Phase 4 |
| Q-007 | What **official DTR template** and signature requirements must exports follow? | Affects report generation | School | ❓ Open | Before Phase 5 |
| Q-008 | What is the **required total internship-hour target** for each batch? | Affects reporting and checkpoints | School | ❓ Open | Before Phase 5 |

### 1.2 Technical Questions

| # | Question | Impact | Owner | Status | Deadline |
|---|----------|--------|-------|--------|----------|
| Q-101 | Should we use **Redis** for caching sessions and permissions? | Performance | Dev Team | ❓ Open | Phase 2 |
| Q-102 | Should we implement **WebSocket** for real-time updates? | UX | Dev Team | ❓ Open | Phase 5 |
| Q-103 | Should we support **GraphQL** in addition to REST? | API design | Dev Team | ❌ Decided: REST only | - |
| Q-104 | Which **state management** library for React? | Frontend | Dev Team | 🟡 Recommended: Zustand (final pick pending) | Phase 3 |
| Q-105 | Should we implement **2FA/MFA** for admin accounts? | Security | Dev Team | ❓ Open | Phase 7 |
| Q-106 | Should we support **biometric authentication** on Android? | UX/Security | Dev Team | ❓ Open | Phase 6 |
| Q-107 | What **file storage** solution for production? | Infrastructure | Dev Team | ❓ Open | Phase 7 |
| Q-108 | Should we implement **push notifications**? | UX | Dev Team | 🟡 Decided: in-app MVP only; push deferred | Phase 5+ |
| Q-109 | What is the official **evaluation score-to-rating scale**? | Schema/UI | Adviser/School | ❓ Open | Before Phase 6 |
| Q-110 | Do **overnight shifts** occur in practice? | Schema | Adviser/Company | ❓ Open | Before Phase 4 |

### 1.3 Business/Process Questions

| # | Question | Impact | Owner | Status | Deadline |
|---|----------|--------|-------|--------|----------|
| Q-201 | Can **coordinators verify** attendance or only review? | Permission scope | Adviser | ❓ Open | Before Phase 4 |
| Q-202 | Can interns **view supervisor notes** on their records? | Visibility | Adviser | ❓ Open | Before Phase 4 |
| Q-203 | Are there **department-level coordinators**? | Role granularity | School | ❓ Open | Before Phase 2 |
| Q-204 | Can supervisors be **interns in other batches**? | Edge case | School | ❓ Open | Before Phase 2 |
| Q-205 | What happens to attendance when **supervisor is unassigned**? | Workflow | Adviser | ❓ Open | Before Phase 4 |
| Q-206 | Should we support **multiple supervisors** per intern? | Assignment | School | ❓ Open | Before Phase 2 |
| Q-207 | What is the **appeal process** for rejected attendance? | Workflow | Adviser | ❓ Open | Before Phase 4 |
| Q-208 | Should we support **retroactive attendance** entry? | Data entry | Adviser | ❓ Open | Before Phase 4 |

---

## 2. Assumptions Register

### 2.1 Technical Assumptions

| # | Assumption | Rationale | Risk if Wrong | Validation Method |
|---|------------|-----------|---------------|-------------------|
| A-001 | Single organization deployment (MPDO Angat) | Per Handoff §2 | Multi-tenancy needed | Confirm with stakeholders |
| A-002 | All authorized roles access both web and Android | Per Handoff §2 | Platform-specific features needed | User testing |
| A-003 | Backend is authority for calculations and verification | Per DTR §3 | Client-side calculation needed | Architecture review |
| A-004 | npm workspaces sufficient for monorepo | Per Handoff §3 | Need Turborepo/Nx | Team preference |
| A-005 | PostgreSQL sufficient for data volume | Per Handoff §3 | Need sharding/replication | Load testing |
| A-006 | Expo managed workflow sufficient | Per Handoff §3 | Need bare React Native | Feature requirements |
| A-007 | Prisma ORM suitable for project | Per Handoff §3 | Need different ORM | Team evaluation |
| A-008 | Zod sufficient for validation | Per Handoff §3 | Need different validation | Team evaluation |

### 2.2 Business Assumptions

| # | Assumption | Rationale | Risk if Wrong | Validation Method |
|---|------------|-----------|---------------|-------------------|
| A-101 | Official policies will be confirmed before implementation | Per Handoff §11 | Delays in Phase 4 | Adviser confirmation |
| A-102 | School/company forms are authoritative | Per Handoff §1 | Conflicting requirements | Document review |
| A-103 | Internship duration is 500 hours (typical) | Per Cheatsheet §3-4 | Different requirement | School confirmation |
| A-104 | Attendance must be recorded daily | Per DTR §5 | Flexible recording needed | Policy confirmation |
| A-105 | Supervisor verification is mandatory | Per DTR §4 | Auto-approval acceptable | Policy confirmation |
| A-106 | Offline capability is critical | Per DTR §8 | Online-only acceptable | User research |

### 2.3 Environment Assumptions

| # | Assumption | Rationale | Risk if Wrong | Validation Method |
|---|------------|-----------|---------------|-------------------|
| A-201 | Development on Windows machine | Per Handoff §4 | Need Linux/macOS | Environment check |
| A-202 | GitHub for source control | Per project setup | Need different VCS | Team preference |
| A-203 | Internet available for development | Per standard dev | Offline development needed | Environment check |
| A-204 | PostgreSQL can be installed locally | Per Handoff §6 | Need Docker/cloud | Environment check |
| A-205 | Android Studio available for mobile dev | Per Handoff §4 | Need alternative | Environment check |
| A-206 | Organization timezone is `Asia/Manila` (UTC+8, no DST) | PH deployment, single org | Wrong work_date boundaries, lateness calc | Confirm with school/org; make configurable |

---

## 3. Decision Register

### 3.1 Architecture Decisions

| # | Decision | Status | Date | Rationale | Alternatives Considered |
|---|----------|--------|------|-----------|------------------------|
| D-001 | Modular monolith architecture | ✅ Accepted | 2026-12-12 | Simplicity, shared codebase, easier deployment | Microservices (rejected: overkill for MVP) |
| D-002 | PostgreSQL as primary database | ✅ Accepted | 2026-12-12 | ACID compliance, JSON support, mature ecosystem | MySQL, MongoDB (rejected: less suitable for relational data) |
| D-003 | React + Vite for web | ✅ Accepted | 2026-12-12 | Fast development, modern tooling, TypeScript support | Next.js, Angular (rejected: simpler is better for MVP) |
| D-004 | React Native + Expo for mobile | ✅ Accepted | 2026-12-12 | Cross-platform, OTA updates, built-in SQLite | Flutter, Native (rejected: Expo faster for MVP) |
| D-005 | Express + TypeScript for backend | ✅ Accepted | 2026-12-12 | Mature ecosystem, TypeScript support, flexibility | NestJS, Fastify (rejected: Express simpler) |
| D-006 | Prisma ORM | ✅ Accepted | 2026-12-12 | Type-safe, migrations, excellent DX | TypeORM, Sequelize (rejected: Prisma better TypeScript) |
| D-007 | Zod for validation | ✅ Accepted | 2026-12-12 | TypeScript-first, schema validation, inference | Joi, Yup (rejected: Zod better TS integration) |
| D-008 | REST API (not GraphQL) | ✅ Accepted | 2026-12-12 | Simpler, cacheable, well-understood | GraphQL (rejected: overkill for MVP) |
| D-009 | JWT + refresh tokens | ✅ Accepted | 2026-12-12 | Stateless auth, scalable, standard | Session-only (rejected: less scalable) |
| D-010 | Argon2id for password hashing | ✅ Accepted | 2026-12-12 | Modern, secure, recommended | bcrypt (rejected: Argon2id more secure) |
| D-011 | Offline-first with SQLite | ✅ Accepted | 2026-12-12 | Critical requirement for Android | Online-only (rejected: violates requirements) |
| D-012 | npm workspaces for monorepo | ✅ Accepted | 2026-12-12 | Simple, built-in, sufficient | Turborepo, Nx (rejected: added complexity) |
| D-013 | SHA256 for Git object format | ✅ Accepted | 2026-12-12 | GitHub compatibility requirement | SHA1 (rejected: GitHub rejected) |
| D-014 | snake_case for DB columns + API JSON; camelCase for internal TS | ✅ Accepted | 2026-12-12 | Audit C1 — explicit mapping layer documented in API contract + shared-types | Uniform camelCase on wire (rejected: DB convention) |
| D-015 | shared-types = single source of truth; api-contracts imports it | ✅ Accepted | 2026-12-12 | Audit C2 — removes duplicate definitions | Duplicate types per package (rejected: drift risk) |
| D-016 | No hardcoded policy values in business rules | ✅ Accepted | 2026-12-12 | Audit C3 — unresolved policies return explicit errors | Default 8h/24h assumptions (rejected: invented policy) |
| D-017 | Split client sync-status vs server verification-status | ✅ Accepted | 2026-12-12 | Audit H1 — separate state machines per layer | Single merged enum (rejected: ambiguous) |
| D-018 | `in_progress` = active attendance record state | ✅ Accepted | 2026-12-12 | Audit H5 — explicit state for open shifts | Implicit "active" string (rejected: undefined) |
| D-019 | break events = `break_start`/`break_end` | ✅ Accepted | 2026-12-12 | Audit H2 — matches ERD enum | Single `break` event (rejected: loses start/end) |
| D-020 | Multi-shift attendance; no `UNIQUE(intern_id,date)`; overlap prevented at app layer | ✅ Accepted | 2026-12-12 | Phase 1.1 decision — supports split shifts | Unique-per-day constraint (rejected: blocks multi-shift) |
| D-021 | `TIMESTAMPTZ` + separate `work_date` column | ✅ Accepted | 2026-12-12 | Audit H9 — overnight-shift ready, TZ-safe | Naive `TIMESTAMP` (rejected: ambiguous TZ) |
| D-022 | Preserve raw evaluation score; rating conversion pending | ✅ Accepted | 2026-12-12 | Phase 1.1 decision — Cheatsheet scale unconfirmed | Force 1–5 integer (rejected: contradicts source) |
| D-023 | Notifications MVP = in-app only; push deferred | ✅ Accepted | 2026-12-12 | Phase 1.1 decision — scope control | Push in MVP (rejected: extra infra) |
| D-024 | Zustand recommended for web state management | 🟡 Recommended | 2026-12-12 | Phase 1.1 decision — lightweight, TS-friendly | Redux (rejected: heavier for MVP) |
| D-025 | Web = cookie auth; Android = bearer token auth | ✅ Accepted | 2026-12-12 | Phase 1.1 decision — platform-appropriate transport | Bearer everywhere (rejected: cookie benefits lost on web) |

### 3.2 Pending Decisions

| # | Decision | Status | Blocking | Deadline |
|---|----------|--------|----------|----------|
| PD-001 | State management library — **Zustand recommended** (D-024), final pick pending review | 🟡 Recommended | Phase 3 | Before web app init |
| PD-002 | File storage solution (S3 vs MinIO vs local) | ❓ Pending | Phase 7 | Before deployment |
| PD-003 | Caching strategy (Redis vs in-memory) | ❓ Pending | Phase 2 | Before backend init |
| PD-004 | Email service provider | ❓ Pending | Phase 5 | Before notifications |
| PD-005 | Push notification service | ❓ Pending | Phase 5 | Before mobile features |
| PD-006 | Testing framework (Jest vs Vitest) | ❓ Pending | Phase 2 | Before backend init |
| PD-007 | Linting/formatting (ESLint + Prettier config) | ❓ Pending | Phase 2 | Before code init |

---

## 4. Risk Register

### 4.1 Technical Risks

| # | Risk | Probability | Impact | Mitigation | Owner |
|---|------|-------------|--------|------------|-------|
| R-001 | Unresolved attendance policies delay implementation | High | High | Get official clarification early | Project Lead |
| R-002 | Offline sync complexity causes bugs | Medium | High | Thorough testing, phased rollout | Dev Team |
| R-003 | Performance issues with large attendance data | Medium | Medium | Database indexing, query optimization | Dev Team |
| R-004 | Security vulnerabilities in auth | Low | High | Security audit, penetration testing | Dev Team |
| R-005 | Android app store rejection | Low | Medium | Follow Expo guidelines, test thoroughly | Dev Team |
| R-006 | PostgreSQL not installed on dev machine | High | Medium | Install early or use Docker | Dev Team |
| R-007 | Android Studio setup issues | Medium | Medium | Follow official docs, community support | Dev Team |
| R-008 | Scope creep beyond MVP | Medium | Medium | Strict milestone adherence | Project Lead |

### 4.2 Business Risks

| # | Risk | Probability | Impact | Mitigation | Owner |
|---|------|-------------|--------|------------|-------|
| R-101 | School policies change during development | Medium | High | Flexible policy engine, versioning | Project Lead |
| R-102 | Stakeholder requirements unclear | High | High | Regular check-ins, documentation | Project Lead |
| R-103 | Adoption resistance from users | Medium | Medium | Training, user-friendly UI | Project Lead |
| R-104 | Data privacy concerns | Low | High | Compliance review, data protection | Legal/Security |
| R-105 | Integration with school systems fails | Medium | Medium | Manual fallback processes | IT Team |

---

## 5. Dependencies & Blockers

### 5.1 External Dependencies

| Dependency | Required For | Status | Owner |
|------------|--------------|--------|-------|
| Official attendance policies | Phase 4 implementation | ❌ Pending | Adviser |
| Official DTR template | Phase 5 reports | ❌ Pending | School |
| Total hour target | Phase 5 reporting | ❌ Pending | School |
| Google OAuth credentials | Phase 2 auth | ❌ Pending | Dev Team |
| PostgreSQL installation | Phase 2 backend | ❌ Pending | Dev Team |
| Android Studio installation | Phase 3 mobile | ❌ Pending | Dev Team |
| File storage credentials | Phase 5 documents | ❌ Pending | Dev Team |

### 5.2 Internal Dependencies

| Dependency | Required For | Status | Owner |
|------------|--------------|--------|-------|
| Phase 1 approval | Phase 2 start | ❌ Pending | User |
| Environment setup | Phase 2 start | ❌ Pending | Dev Team |
| Design review | Phase 2 start | ❌ Pending | User |

---

## 6. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial register from canonical docs |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Added D-014 to D-025 (Phase 1.1 decisions), Q-109/Q-110, updated PD-001, status corrections |
| 1.1.1 | 2026-12-12 | Devin (Phase 1.1.1) | Added A-206 (org timezone Asia/Manila assumption) to fix dangling ERD reference |
