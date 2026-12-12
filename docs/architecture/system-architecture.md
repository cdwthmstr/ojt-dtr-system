# System Architecture & Component Diagrams

> **Document Status:** Phase 1.1 — Corrected after Validation Audit
> **Source:** DTR System §3, Developer Handoff §3
> **Last Updated:** 2026-12-12

---

## 1. Architecture Overview

### 1.1 Design Principles

- **Modular Monolith:** Single deployable backend with clear module boundaries
- **Offline-First:** Android app works without internet for attendance capture
- **Backend Authority:** All calculations, permissions, and verification on server
- **Shared Contracts:** TypeScript types shared across web, mobile, and backend
- **Audit-First:** All sensitive actions logged immutably

### 1.2 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                 │
├─────────────────────────────┬───────────────────────────────────┤
│   WEB APPLICATION           │   ANDROID APPLICATION             │
│   React + Vite + TypeScript │   React Native + Expo + TypeScript│
│                             │                                   │
│   • Full DTR interface      │   • DTR recording (offline-first) │
│   • Admin dashboards        │   • Supervisor verification       │
│   • Reports & exports       │   • Sync queue management         │
│   • Document management     │   • Secure local storage          │
└──────────────┬──────────────┴──────────────┬────────────────────┘
               │                             │
               │         REST API            │
               │    (JSON over HTTPS)        │
               │                             │
               ▼                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express)                          │
│                   Node.js + TypeScript                          │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Auth      │  │   RBAC      │  │  Validation │            │
│  │   Module    │  │   Middleware│  │   (Zod)     │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │  Attendance │  │   Users     │  │   Policies  │            │
│  │   Module    │  │   Module    │  │   Module    │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │  Documents  │  │   Reports   │  │   Audit     │            │
│  │   Module    │  │   Module    │  │   Module    │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │  Sync       │  │   Email     │  │   Storage   │            │
│  │   Service   │  │   Service   │  │   Service   │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               │ Prisma ORM
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE (PostgreSQL)                      │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Users     │  │ Attendance  │  │  Policies   │            │
│  │   & Roles   │  │   Records   │  │   & Rules   │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │  Documents  │  │   Audit     │  │   Sync      │            │
│  │   Files     │  │    Logs     │  │   Metadata  │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ File Storage
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    OBJECT STORAGE (S3/MinIO)                    │
│                                                                 │
│  • Document uploads                                             │
│  • Export files (PDF/CSV)                                       │
│  • Profile pictures                                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Web App** | React + Vite + TypeScript | Browser-based full interface |
| **Mobile App** | React Native + Expo + TypeScript | Android APK |
| **Backend** | Node.js + Express + TypeScript | REST API, business logic |
| **Database** | PostgreSQL | Central data store |
| **ORM** | Prisma | Database access & migrations |
| **Validation** | Zod | Request/response validation |
| **Mobile Local DB** | expo-sqlite | Offline attendance storage |
| **Secure Storage** | expo-secure-store | Mobile secrets/tokens |
| **Auth** | Google OIDC + Argon2id | Identity & password hashing |
| **File Storage** | S3-compatible (MinIO/AWS) | Documents & exports |
| **Monorepo** | npm workspaces | Shared code & types |

---

## 3. Component Architecture

### 3.1 Backend Modules

```
server/src/
├── modules/
│   ├── auth/              # Authentication & session management
│   │   ├── google-oauth.ts
│   │   ├── password-auth.ts
│   │   ├── session.ts
│   │   └── account-linking.ts
│   ├── users/             # User & role management
│   │   ├── user-service.ts
│   │   ├── role-service.ts
│   │   └── permission-service.ts
│   ├── organization/      # Org structure
│   │   ├── department-service.ts
│   │   ├── site-service.ts
│   │   ├── batch-service.ts
│   │   └── assignment-service.ts
│   ├── attendance/        # DTR core
│   │   ├── attendance-service.ts
│   │   ├── calculation-service.ts
│   │   ├── verification-service.ts
│   │   ├── adjustment-service.ts
│   │   └── policy-service.ts
│   ├── documents/         # Document management
│   │   ├── document-service.ts
│   │   ├── upload-service.ts
│   │   └── requirement-service.ts
│   ├── reports/           # Reporting & exports
│   │   ├── report-service.ts
│   │   ├── pdf-generator.ts
│   │   └── csv-generator.ts
│   ├── sync/              # Offline sync
│   │   ├── sync-service.ts
│   │   ├── conflict-resolver.ts
│   │   └── queue-processor.ts
│   └── audit/             # Audit logging
│       ├── audit-service.ts
│       └── log-writer.ts
├── middleware/
│   ├── auth.ts            # Authentication middleware
│   ├── rbac.ts            # Role-based access control
│   ├── validation.ts      # Request validation
│   ├── error-handler.ts   # Central error handling
│   └── rate-limit.ts      # Rate limiting
├── database/
│   ├── prisma.ts          # Prisma client
│   ├── migrations/        # Database migrations
│   └── seeds/             # Seed data
├── services/
│   ├── email.ts           # Email notifications
│   ├── storage.ts         # File storage
│   └── cache.ts           # Caching layer
├── validators/            # Zod schemas
│   ├── auth.validator.ts
│   ├── attendance.validator.ts
│   ├── user.validator.ts
│   └── policy.validator.ts
└── routes/
    ├── auth.routes.ts
    ├── user.routes.ts
    ├── attendance.routes.ts
    ├── document.routes.ts
    ├── report.routes.ts
    └── sync.routes.ts
```

### 3.2 Frontend Structure (Web)

```
apps/web/src/
├── components/            # Reusable UI components
│   ├── ui/               # Base UI (buttons, inputs, cards)
│   ├── layout/           # Layout components (header, sidebar)
│   └── attendance/       # DTR-specific components
├── pages/                # Route pages
│   ├── auth/             # Login, register
│   ├── dashboard/        # Main dashboard
│   ├── attendance/       # DTR recording & viewing
│   ├── verification/     # Supervisor verification
│   ├── documents/        # Document management
│   ├── reports/          # Report generation
│   └── admin/            # Admin panels
├── hooks/                # Custom React hooks
├── services/             # API client services
├── store/                # State management (Zustand/Redux)
├── utils/                # Utility functions
└── types/                # TypeScript types (shared)
```

### 3.3 Mobile Structure (Android)

```
apps/mobile/src/
├── components/            # Reusable UI components
├── screens/              # App screens
│   ├── auth/             # Login screen
│   ├── attendance/       # DTR recording screen
│   ├── verification/     # Verification screen
│   ├── documents/        # Document upload
│   └── settings/         # App settings
├── navigation/           # Navigation setup
├── services/             # API client & sync services
├── database/             # SQLite local database
│   ├── schema.ts         # Local DB schema
│   ├── migrations.ts     # Local DB migrations
│   └── queries.ts        # Local DB queries
├── sync/                 # Offline sync logic
│   ├── queue.ts          # Sync queue management
│   ├── sync-engine.ts    # Sync engine
│   └── conflict-handler.ts
├── storage/              # Secure storage
├── hooks/                # Custom hooks
└── types/                # TypeScript types (shared)
```

### 3.4 Shared Packages

```
packages/
├── shared-types/          # @ojt-dtr/shared-types — entity types (camelCase)
│   └── index.ts           # Single source of truth for all entity types
├── business-rules/        # @ojt-dtr/business-rules — validation & calculation stubs
│   └── index.ts           # NON-PRODUCTION stubs; no hardcoded policy defaults
└── api-contracts/         # @ojt-dtr/api-contracts — request/response contracts
    └── index.ts           # Imports entity types from shared-types
```

**Naming convention (approved Phase 1.1):**
- Database columns: `snake_case` (ERD is canonical)
- API JSON wire fields: `snake_case` (REST contract is canonical)
- Internal TypeScript properties: `camelCase` (shared-types is canonical)
- **Mapping responsibility:** a serialization layer in each client and in the backend maps snake_case ↔ camelCase. Contract/type authors must not mix conventions within a layer.

---

## 4. Data Flow Architecture

### 4.1 Online Attendance Recording Flow

```
User Action (Time In)
    │
    ▼
React/React Native Component
    │
    ▼
API Client (shared-types)
    │
    ▼
Express Route Handler
    │
    ├── Auth Middleware (verify token)
    ├── RBAC Middleware (check permission)
    ├── Validation Middleware (Zod schema)
    │
    ▼
Attendance Service
    │
    ├── Check for existing active shift
    ├── Create attendance_event record
    ├── Update attendance_record status
    ├── Write audit log
    │
    ▼
Prisma → PostgreSQL
    │
    ▼
Response to Client
    │
    ▼
UI Update (show elapsed timer)
```

### 4.2 Offline Attendance Recording Flow

```
User Action (Time In) [Offline]
    │
    ▼
React Native Component
    │
    ▼
Local SQLite Database
    │
    ├── Save attendance_event locally
    ├── Add to sync_queue table
    ├── Set sync_status = 'pending'        (client sync state)
    │
    ▼
UI Update (show "Locally saved" status)
    │
    ▼
[When connectivity returns]
    │
    ▼
Sync Engine
    │
    ├── Fetch pending events from SQLite
    ├── For each event:
    │   ├── POST to /api/v1/sync/events
    │   ├── Include client_event_id (idempotency)
    │   ├── Include device_timestamp
    │   ├── Backend validates & processes
    │   ├── Returns acknowledgment or conflict
    │   └── Update local sync status
    │
    ▼
Local SQLite Update
    │
    ├── Set sync_status = 'synced'          (upload acknowledged)
    ├── Store server_event_id
    └── Clear from sync_queue
    │
    ▼
Server-side: attendance record becomes status='pending'
             (awaiting supervisor verification — SEPARATE
              state from client sync status; sync ≠ verification)
```

### 4.3 Verification Flow

```
Supervisor Reviews Attendance
    │
    ▼
GET /api/v1/attendance/pending?intern_id=xxx
    │
    ▼
Display Pending Records
    │
    ▼
Supervisor Action (Verify/Reject)
    │
    ▼
POST /api/v1/attendance/:id/verify
    │
    ├── Auth Middleware
    ├── RBAC Middleware (supervisor role)
    ├── Assignment Check (is assigned intern?)
    ├── Validation Middleware
    │
    ▼
Verification Service
    │
    ├── Check record not already verified
    ├── Create attendance_verification record
    ├── Update attendance_record status
    ├── Calculate verified hours (if approved)
    ├── Write to hour_ledger
    ├── Write audit log
    │
    ▼
Prisma → PostgreSQL
    │
    ▼
Response to Client
    │
    ▼
UI Update (show verified status)
```

---

## 5. Security Architecture

### 5.1 Authentication Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   Backend   │────▶│   Google    │
│             │     │             │     │   OAuth     │
└─────────────┘     └─────────────┘     └─────────────┘
      │                   │
      │  1. Login request │
      │──────────────────▶│
      │                   │
      │  2. Verify token  │
      │                   │────▶│
      │                   │     │
      │  3. Return user   │     │
      │◀──────────────────│     │
      │                   │     │
      │  4. Create session│     │
      │                   │     │
      │  5. Set cookie    │     │
      │◀──────────────────│     │
```

### 5.2 Password Authentication Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   Backend   │────▶│  Database   │
│             │     │             │     │             │
└─────────────┘     └─────────────┘     └─────────────┘
      │                   │                   │
      │  1. Login request │                   │
      │  (email, password)│                   │
      │──────────────────▶│                   │
      │                   │                   │
      │                   │  2. Find user     │
      │                   │──────────────────▶│
      │                   │                   │
      │                   │  3. Verify hash   │
      │                   │  (Argon2id)       │
      │                   │                   │
      │  4. Return session│                   │
      │◀──────────────────│                   │
```

### 5.3 RBAC Middleware Chain

```
Request → Auth Middleware → RBAC Middleware → Validation → Controller
                │                 │
                │                 ├── Check role
                │                 ├── Check permission
                │                 ├── Check data scope
                │                 └── Check assignment
                │
                └── Verify JWT/session token
```

---

## 6. Offline Architecture (Android)

### 6.1 Local Database Schema (SQLite)

> **Canonical source:** `docs/architecture/offline-sync-design.md` §2.2 is the authoritative local schema. The version below mirrors it — keep both in sync. Local columns are `snake_case`; TypeScript accessors use `camelCase`.

```sql
-- Local attendance events (offline queue)
CREATE TABLE local_attendance_events (
  id TEXT PRIMARY KEY,                    -- UUID v4 (client-generated)
  server_event_id TEXT,                   -- populated after sync
  intern_id TEXT NOT NULL,                -- intern_profiles.id
  work_date TEXT,                         -- org-local work date 'YYYY-MM-DD'
  event_type TEXT NOT NULL,               -- 'time_in', 'time_out', 'break_start', 'break_end', 'note'
  event_timestamp TEXT NOT NULL,          -- ISO 8601 device timestamp
  device_timestamp TEXT NOT NULL,         -- device clock time
  server_timestamp TEXT,                  -- populated after sync
  payload TEXT NOT NULL,                  -- JSON event data
  sync_status TEXT NOT NULL DEFAULT 'pending',
    -- CLIENT sync states only: 'pending', 'processing', 'synced',
    -- 'conflict', 'error', 'archived'
    -- (server verification states live on attendance_records,
    --  NOT here — see §6.2)
  conflict_data TEXT,                     -- JSON conflict details
  retry_count INTEGER DEFAULT 0,
  last_attempt_at TEXT,
  next_retry_at TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  synced_at TEXT
);

-- Indexes for performance
CREATE INDEX idx_local_events_status ON local_attendance_events(sync_status);
CREATE INDEX idx_local_events_intern ON local_attendance_events(intern_id);
CREATE INDEX idx_local_events_timestamp ON local_attendance_events(event_timestamp);
CREATE INDEX idx_local_events_retry ON local_attendance_events(next_retry_at)
  WHERE sync_status = 'pending';

-- Sync queue metadata
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  priority INTEGER DEFAULT 0,             -- higher = process first
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 5,
  last_attempt_at TEXT,
  next_retry_at TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'failed', 'completed'
  error_message TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  FOREIGN KEY (event_id) REFERENCES local_attendance_events(id)
);

-- Local policy cache (for offline validation)
CREATE TABLE local_policies (
  id TEXT PRIMARY KEY,
  policy_type TEXT NOT NULL,
  policy_data TEXT NOT NULL,        -- JSON policy rules
  version INTEGER NOT NULL,
  effective_from TEXT NOT NULL,
  effective_to TEXT,
  cached_at TEXT NOT NULL
);

-- Device registration
CREATE TABLE device_info (
  id TEXT PRIMARY KEY,
  device_id TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  app_version TEXT NOT NULL,
  device_name TEXT,
  os_version TEXT,
  last_sync_at TEXT,
  registered_at TEXT NOT NULL
);

-- Sync history (local audit trail)
CREATE TABLE sync_history (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  action TEXT NOT NULL,             -- 'queued', 'sent', 'acknowledged', 'conflict', 'error'
  timestamp TEXT NOT NULL,
  details TEXT,                     -- JSON details
  FOREIGN KEY (event_id) REFERENCES local_attendance_events(id)
);
```

### 6.2 State Models — Three Separate Concepts

| Layer | States | Storage | Meaning |
|-------|--------|---------|---------|
| **Client sync status** | `pending`, `processing`, `synced`, `conflict`, `error`, `archived` | local `sync_status` column | Offline upload queue state only |
| **Server ingestion status** | `pending`, `synced`, `conflict`, `error` | `sync_metadata.sync_status` | Whether server accepted the event |
| **Attendance verification status** | `in_progress`, `draft`, `pending`, `verified`, `rejected`, `corrected` | `attendance_records.status` | Supervisor review lifecycle |

**Critical rule:** sync success (`synced`) means only "server received the event." It does NOT mean verification. Verification states are fetched separately via `GET /api/v1/attendance` or delivered via in-app notifications.

| Client sync_status | UI Display |
|--------------------|------------|
| `pending` | "Locally saved" |
| `processing` | "Syncing..." |
| `synced` | "Synced" |
| `conflict` | "Conflict - needs attention" |
| `error` | "Sync error - will retry" |
| `archived` | "Archived" |

---

## 7. Integration Points

### 7.1 External Services

| Service | Purpose | Protocol |
|---------|---------|----------|
| **Google OAuth** | User authentication | HTTPS/OIDC |
| **Object Storage** | File uploads/downloads | S3 API |
| **Email Service** | Notifications, password reset | SMTP/API |
| **Push Notifications** | Mobile alerts (future) | FCM/APNs |

### 7.2 API Gateway Pattern

```
Client → API Gateway → Backend Services
         │
         ├── Rate Limiting
         ├── Authentication
         ├── Request Routing
         └── Response Caching
```

---

## 8. Deployment Architecture

### 8.1 Development Environment

```
Local Machine (Windows)
├── Node.js + npm
├── PostgreSQL (local or Docker)
├── Android Studio + Emulator
└── VS Code
```

### 8.2 Production Environment (Recommended)

```
┌─────────────────────────────────────────────────────────┐
│                    Load Balancer                        │
│              (Nginx / CloudFlare / AWS ALB)             │
└──────────────────────┬──────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
┌───────────────┐             ┌───────────────┐
│   Web App     │             │   API Server  │
│   (Static)    │             │   (Express)   │
│   CDN/Vercel  │             │   (Docker)    │
└───────────────┘             └───────┬───────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
                    ▼                 ▼                 ▼
            ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
            │  PostgreSQL   │ │  Object       │ │   Redis       │
            │  (Primary)    │ │  Storage      │ │   (Cache)     │
            │               │ │  (S3/MinIO)   │ │               │
            └───────────────┘ └───────────────┘ └───────────────┘
```

### 8.3 Mobile Distribution

- **Development:** Expo Go / Development Build
- **Testing:** Internal testing track (Google Play)
- **Production:** APK/AAB via EAS Build

---

## 9. Architecture Decision Records (ADRs)

### ADR-001: Modular Monolith over Microservices

**Status:** Accepted
**Context:** Need to balance simplicity with future scalability
**Decision:** Use modular monolith for first release
**Consequences:** Easier deployment, shared codebase, can extract services later if needed

### ADR-002: PostgreSQL over other databases

**Status:** Accepted
**Context:** Need relational data with complex queries for attendance
**Decision:** PostgreSQL as primary database
**Consequences:** ACID compliance, JSON support, mature ecosystem

### ADR-003: Expo over bare React Native

**Status:** Accepted
**Context:** Need rapid mobile development with offline capabilities
**Decision:** Expo managed workflow
**Consequences:** Easier setup, built-in SQLite, OTA updates, but less native control

### ADR-004: Prisma over TypeORM/Sequelize

**Status:** Accepted
**Context:** Need type-safe database access with migrations
**Decision:** Prisma ORM
**Consequences:** Excellent TypeScript support, migration management, but vendor lock-in

### ADR-005: Offline-first with SQLite

**Status:** Accepted
**Context:** Attendance must be recorded even without internet
**Decision:** Local SQLite + sync queue
**Consequences:** Complex sync logic, but reliable offline experience

### ADR-006: Naming convention across layers

**Status:** Accepted (Phase 1.1)
**Context:** Audit found snake_case/camelCase drift between DB, API, and TS packages
**Decision:** DB columns + API JSON = snake_case; internal TypeScript = camelCase; explicit serialization layer owns mapping
**Consequences:** One mapping point per boundary; types stay idiomatic

### ADR-007: In-app notifications for MVP

**Status:** Accepted (Phase 1.1)
**Context:** Handoff lists notifications as a core module; push needs FCM/APNs setup
**Decision:** In-app notification center only for MVP; push/email deferred
**Consequences:** `notifications` table ships now; channels extensible via `channel` column

### ADR-008: Multi-shift attendance model

**Status:** Accepted (Phase 1.1)
**Context:** Audit flagged ambiguity — one record per day vs multiple shifts
**Decision:** One `attendance_records` row per shift; no UNIQUE(intern_id, work_date); overlap forbidden via exclusion constraint + app check
**Consequences:** Supports split shifts; requires `work_date` + TIMESTAMPTZ for correctness

---

## 10. Open Architecture Questions

| # | Question | Impact | Status |
|---|----------|--------|--------|
| 1 | Should we use Redis for caching? | Performance | ❓ Deferred to Phase 2 |
| 2 | WebSocket for real-time updates? | UX | ❓ Deferred to Phase 5 |
| 3 | Separate file storage service? | Scalability | ✅ S3-compatible decided |
| 4 | GraphQL vs REST? | API design | ✅ REST chosen per docs |
| 5 | State management library? | Frontend | ✅ Zustand (approved Phase 1.1 — initial selection, revisitable) |
| 6 | Push notifications? | Mobile UX | ✅ In-app notifications = MVP; push deferred (approved Phase 1.1) |

---

## 11. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial architecture from canonical docs |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Audit corrections: canonical SQLite schema, three-layer state model, naming convention, corrected flow states, ADR-006..008 |
