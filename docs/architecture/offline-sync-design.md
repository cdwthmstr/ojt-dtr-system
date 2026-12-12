# Android Offline Synchronization & Conflict Resolution Design

> **Document Status:** Phase 1.1 — Corrected after Validation Audit
> **Source:** DTR System §8, Developer Handoff §9
> **Last Updated:** 2026-12-12
> **Platform:** React Native + Expo + expo-sqlite

---

## 1. Overview

The Android application must support **offline-first attendance recording**. Users must be able to record Time In/Time Out, breaks, and notes without internet connectivity. Events are stored locally in SQLite and synchronized to the backend when connectivity is restored.

### 1.1 Design Principles

- **Save First, Sync Later:** Local save is the source of truth for user action
- **Idempotent Operations:** Unique client event IDs prevent duplicates
- **Never Lose Data:** Pending records survive app restart, crash, or network loss
- **No Silent Overwrites:** Conflicts require explicit resolution
- **Device Time ≠ Server Time:** Both timestamps recorded separately
- **No Auto-Approval:** Sync success does not equal verification

---

## 2. Offline Architecture

### 2.1 Component Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     ANDROID APPLICATION                        │
│                                                                 │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐      │
│  │   UI Layer  │────▶│  Sync Queue │────▶│ Local DB    │      │
│  │ (React      │     │  Manager    │     │ (SQLite)    │      │
│  │  Native)    │     │             │     │             │      │
│  └─────────────┘     └─────────────┘     └─────────────┘      │
│        │                   │                   │               │
│        │                   │                   │               │
│        ▼                   ▼                   ▼               │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐      │
│  │ User Action │     │ Background  │     │ Secure      │      │
│  │ Handler     │     │ Sync Engine │     │ Storage     │      │
│  └─────────────┘     └─────────────┘     └─────────────┘      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
         │                                    │
         │         When Online                │
         ▼                                    ▼
┌─────────────────┐              ┌─────────────────────────┐
│   Backend API   │◀─────────────│   Conflict Resolver     │
│   (Express)     │              │   (Local + Server)      │
└─────────────────┘              └─────────────────────────┘
```

### 2.2 Local Database Schema (SQLite)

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
    -- CLIENT sync states ONLY: 'pending', 'processing', 'synced',
    -- 'conflict', 'error', 'archived'
    -- Server verification states (verified/rejected/etc.) are
    -- NOT stored here — they live on attendance_records server-side
    -- and are fetched via the attendance API or notifications.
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

-- Local policy cache
CREATE TABLE local_policies (
  id TEXT PRIMARY KEY,
  policy_type TEXT NOT NULL,
  policy_data TEXT NOT NULL,              -- JSON policy rules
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

-- Sync history (audit trail)
CREATE TABLE sync_history (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  action TEXT NOT NULL,                   -- 'queued', 'sent', 'acknowledged', 'conflict', 'error'
  timestamp TEXT NOT NULL,
  details TEXT,                           -- JSON details
  FOREIGN KEY (event_id) REFERENCES local_attendance_events(id)
);
```

### 2.3 Local State Machine — Client Sync States Only

> **Scope clarification (Phase 1.1):** this state machine governs the LOCAL sync queue only. Server-side attendance verification (`pending` → `verified`/`rejected`/`corrected` on `attendance_records`) is a SEPARATE lifecycle owned by the backend. The client learns verification outcomes by fetching attendance records or via in-app notifications — never from sync_status.

```
┌─────────┐     ┌───────────┐     ┌──────────┐
│ PENDING │────▶│ PROCESSING│────▶│  SYNCED  │
└─────────┘     └───────────┘     └──────────┘
     │               │                │
     │               │                │
     ▼               ▼                ▼
┌─────────┐     ┌───────────┐     ┌──────────┐
│  ERROR  │     │ CONFLICT  │     │ ARCHIVED │
└─────────┘     └───────────┘     └──────────┘
     │               │
     │               │
     ▼               ▼
┌─────────────────────────────────────┐
│         RETRY / MANUAL RESOLUTION   │
└─────────────────────────────────────┘
```

**State Transitions (client sync_status):**

| From | To | Trigger | Condition |
|------|----|---------|-----------|
| `pending` | `processing` | Sync engine picks up | Network available |
| `processing` | `synced` | Server acknowledges | Valid response (ingestion only — NOT verification) |
| `processing` | `conflict` | Server returns conflict | Duplicate/conflicting data |
| `processing` | `error` | Network/server error | Retryable failure |
| `error` | `pending` | Retry scheduled | Backoff timer expires |
| `conflict` | `pending` | User resolves | Manual resolution |
| `conflict`/`error` | `archived` | Retention cleanup | After resolution window |

**Server-side flow after `synced`:** the server creates/updates `attendance_records` with status `in_progress`/`pending` per its own rules; supervisor verification then moves it through `pending` → `verified`/`rejected`/`corrected`. The client's next attendance fetch or notification reflects that state.

---

## 3. Sync Engine Design

### 3.1 Sync Engine Architecture

```typescript
// Conceptual structure (not implementation)
class SyncEngine {
  private isOnline: boolean = false;
  private isSyncing: boolean = false;
  private syncQueue: SyncQueue;
  private networkMonitor: NetworkMonitor;

  async initialize() {
    // Register network listener
    this.networkMonitor.onChange((online) => {
      this.isOnline = online;
      if (online) this.triggerSync();
    });

    // Start background sync
    this.startBackgroundSync();
  }

  async processQueue() {
    if (this.isSyncing || !this.isOnline) return;
    
    this.isSyncing = true;
    const batch = await this.syncQueue.getNextBatch(10);
    
    for (const item of batch) {
      try {
        await this.processItem(item);
      } catch (error) {
        await this.handleError(item, error);
      }
    }
    
    this.isSyncing = false;
  }

  async processItem(item: SyncQueueItem) {
    // 1. Prepare payload
    const payload = await this.preparePayload(item);
    
    // 2. Send to server
    const response = await apiClient.post('/api/v1/sync/events', {
      events: [payload]
    });
    
    // 3. Handle response
    if (response.success) {
      await this.markAsSynced(item, response.data);
    } else if (response.conflict) {
      await this.handleConflict(item, response.data);
    } else {
      await this.handleError(item, response.error);
    }
  }
}
```

### 3.2 Sync Trigger Conditions

| Trigger | Condition | Action |
|---------|-----------|--------|
| **App Launch** | App starts | Check pending events, sync if online |
| **Network Restore** | Connectivity returns | Immediately sync pending events |
| **User Action** | Manual "Sync Now" | Force sync all pending |
| **Background** | Periodic check (every 5 min) | Sync if online and pending |
| **Event Created** | New attendance event | Queue for sync if online |

### 3.3 Retry Strategy

```typescript
// Exponential backoff with jitter
function calculateNextRetry(retryCount: number): number {
  const baseDelay = 1000; // 1 second
  const maxDelay = 300000; // 5 minutes
  const jitter = Math.random() * 1000;
  
  const delay = Math.min(
    baseDelay * Math.pow(2, retryCount) + jitter,
    maxDelay
  );
  
  return delay;
}
```

**Retry Policy:**
- Max retries: 5
- Base delay: 1 second
- Max delay: 5 minutes
- Backoff: Exponential (2^retryCount)
- Jitter: Random 0-1000ms to prevent thundering herd

---

## 4. Conflict Resolution

### 4.1 Conflict Types

| Type | Description | Resolution Strategy |
|------|-------------|---------------------|
| **Duplicate Event** | Same `client_event_id` submitted twice | Server returns existing record, client marks as synced |
| **Time Overlap** | Time In overlaps with existing shift | Server rejects, client marks as conflict |
| **Missing Punch** | Time Out without Time In | Server creates record flagged for review (status `pending`), client marks as synced |
| **Policy Violation** | Event violates attendance policy | Server rejects, client marks as conflict |
| **Stale Data** | Device data older than server state | Server returns latest, client updates local |

### 4.2 Conflict Detection

**Server-Side Checks:**

```typescript
// Conceptual conflict detection
async function detectConflict(event: AttendanceEvent): Promise<ConflictResult> {
  // 1. Check for duplicate client_event_id (camelCase fields —
  //    Prisma maps to snake_case columns)
  const existing = await db.attendance_events.findUnique({
    where: { clientEventId: event.clientEventId }
  });
  if (existing) {
    return { type: 'duplicate', existing };
  }

  // 2. Check for overlapping shifts (same intern, overlapping
  //    tstzrange — supports multi-shift days, forbids overlap)
  const overlapping = await db.attendance_records.findFirst({
    where: {
      internId: event.internId,
      workDate: event.workDate,
      AND: [
        { timeIn: { lt: event.timeOut } },
        { timeOut: { gt: event.timeIn } }
      ]
    }
  });
  if (overlapping) {
    return { type: 'overlap', existing: overlapping };
  }

  // 3. Check policy violations
  const policyViolation = await checkPolicy(event);
  if (policyViolation) {
    return { type: 'policy', violation: policyViolation };
  }

  // 4. Check for missing punch
  if (event.event_type === 'time_out' && !hasTimeIn(event)) {
    return { type: 'missing_punch' };
  }

  return { type: 'none' };
}
```

### 4.3 Conflict Resolution Strategies

#### Strategy 1: Server Wins (Default)

```
Client sends event → Server detects conflict → Server returns authoritative state → Client updates local
```

**Use for:** Duplicate events, stale data, policy violations

#### Strategy 2: Client Wins (Manual)

```
Client sends event → Server detects conflict → Client shows conflict UI → User chooses resolution → Client resubmits with resolution flag
```

**Use for:** Missing punches, time overlaps that user confirms

#### Strategy 3: Merge (Future)

```
Client sends event → Server detects conflict → Server merges data → Returns merged result
```

**Use for:** Complex scenarios requiring data merge (deferred to Phase 6)

### 4.4 Conflict UI Flow

```
┌─────────────────────────────────────────────────────────┐
│                   CONFLICT DETECTED                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Event: Time In at 08:00                                │
│  Conflict: Overlaps with existing shift                 │
│                                                         │
│  Existing Shift:                                        │
│  • Time In: 07:30                                       │
│  • Time Out: 16:30                                      │
│                                                         │
│  Your Event:                                            │
│  • Time In: 08:00                                       │
│  • Time Out: 17:00                                      │
│                                                         │
│  Options:                                               │
│  [ ] Keep existing shift                                │
│  [ ] Replace with new event                             │
│  [ ] Merge (combine times)                              │
│  [ ] Cancel and edit manually                           │
│                                                         │
│  [Cancel]                    [Submit Resolution]        │
└─────────────────────────────────────────────────────────┘
```

---

## 5. Idempotency Design

### 5.1 Client Event ID Generation

```typescript
// Generate unique client event ID
function generateClientEventId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Or use UUID v4
import { v4 as uuidv4 } from 'uuid';
const clientEventId = uuidv4();
```

### 5.2 Server-Side Idempotency

```typescript
// Server checks for existing event before processing
async function processEvent(event: AttendanceEvent) {
  // Check if already processed (camelCase — Prisma field names)
  const existing = await db.sync_metadata.findUnique({
    where: { clientEventId: event.clientEventId }
  });

  if (existing) {
    // Return existing result (idempotent) — 'duplicate' signals
    // replay of an already-ingested client_event_id
    return {
      status: 'duplicate',
      serverEventId: existing.serverEventId,
      serverTimestamp: existing.serverTimestamp
    };
  }

  // Process new event
  const result = await createAttendanceEvent(event);

  // Store sync metadata (camelCase fields per naming convention;
  // Prisma maps to snake_case columns)
  await db.sync_metadata.create({
    data: {
      clientEventId: event.clientEventId,
      serverEventId: result.id,
      deviceId: event.deviceId,
      userId: event.userId,
      syncStatus: 'synced',
      deviceTimestamp: event.deviceTimestamp,
      serverTimestamp: new Date(),
      payload: event.payload
    }
  });

  return result;
}
```

### 5.3 Duplicate Prevention

| Scenario | Prevention Method |
|----------|-------------------|
| Same event submitted twice | `client_event_id` unique constraint |
| Multiple Time In without Time Out | Check for active shift before creating |
| Network retry sends duplicate | Idempotency key check |
| App crash during sync | Transaction rollback + retry |

---

## 6. Offline Data Management

### 6.1 Data Retention

| Data Type | Retention | Cleanup |
|-----------|-----------|---------|
| Pending events | Until synced | After successful sync |
| Synced events | 30 days | Auto-cleanup |
| Conflict events | Until resolved | After user resolution |
| Sync history | 7 days | Auto-cleanup |
| Policy cache | Until updated | On policy change |
| Device info | Indefinite | Until logout |

### 6.2 Storage Limits

- **SQLite DB:** Max 100MB (configurable)
- **Pending events:** Max 1000 events
- **Sync queue:** Max 500 items
- **Policy cache:** Max 50 policies

### 6.3 Cleanup Strategy

```typescript
// Periodic cleanup (runs on app launch)
async function cleanupLocalData() {
  const now = new Date();
  
  // Remove synced events older than 30 days
  await db.local_attendance_events.deleteMany({
    where: {
      sync_status: 'synced',
      synced_at: { lt: subDays(now, 30) }
    }
  });
  
  // Remove sync history older than 7 days
  await db.sync_history.deleteMany({
    where: {
      timestamp: { lt: subDays(now, 7) }
    }
  });
  
  // Archive conflict events older than 90 days
  await db.local_attendance_events.updateMany({
    where: {
      sync_status: 'conflict',
      created_at: { lt: subDays(now, 90) }
    },
    data: {
      sync_status: 'archived'
    }
  });
}
```

---

## 7. Security Considerations

### 7.1 Local Data Protection

| Measure | Implementation |
|---------|----------------|
| **Encryption at Rest** | SQLite encryption (SQLCipher) or expo-secure-store |
| **Secure Token Storage** | expo-secure-store for auth tokens |
| **Certificate Pinning** | SSL pinning for API communication |
| **Root Detection** | Detect rooted devices, warn user |
| **Screenshot Prevention** | Disable screenshots on sensitive screens |

### 7.2 Offline Authentication

```typescript
// Cached authentication for offline access
// camelCase per naming convention (internal TS)
interface CachedAuth {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  roles: string[];
  permissions: string[];
}

// Store in expo-secure-store
await SecureStore.setItemAsync('auth_cache', JSON.stringify(cachedAuth));

// Validate on app launch
async function validateOfflineAuth(): Promise<boolean> {
  const cached = await SecureStore.getItemAsync('auth_cache');
  if (!cached) return false;
  
  const auth = JSON.parse(cached);
  const now = new Date();
  const expiresAt = new Date(auth.expiresAt);
  
  // Allow offline access if token not expired
  return now < expiresAt;
}
```

### 7.3 Offline Permissions

**Allowed Offline:**
- Record Time In/Time Out
- Add break duration
- Add shift notes
- View own attendance history
- Queue corrections

**Requires Online:**
- Verify attendance (supervisor)
- Approve/reject corrections
- Access other users' data
- Admin functions
- Policy changes

---

## 8. Monitoring & Debugging

### 8.1 Sync Metrics

```typescript
interface SyncMetrics {
  totalEvents: number;
  pendingEvents: number;
  syncedEvents: number;
  conflictEvents: number;
  errorEvents: number;
  lastSyncAt: string;
  avgSyncTimeMs: number;
  successRate: number;
}
```

### 8.2 Logging

```typescript
// Sync event logging
interface SyncLog {
  timestamp: string;
  eventId: string;
  action: 'queued' | 'sent' | 'acknowledged' | 'conflict' | 'error';
  details: {
    attempt: number;
    durationMs: number;
    error?: string;
    serverResponse?: any;
  };
}
```

### 8.3 Debug Mode

```typescript
// Enable debug logging in development
const DEBUG_SYNC = __DEV__;

function logSync(message: string, data?: any) {
  if (DEBUG_SYNC) {
    console.log(`[Sync] ${message}`, data);
  }
}
```

---

## 9. Testing Strategy

### 9.1 Unit Tests

- Sync queue operations
- Conflict detection logic
- Retry/backoff calculation
- Idempotency checks
- State transitions

### 9.2 Integration Tests

- Offline → Online transition
- Sync with server
- Conflict resolution
- Network failure recovery
- App restart during sync

### 9.3 E2E Tests

- Complete offline workflow
- Multiple devices syncing
- Conflict scenarios
- Data integrity verification

---

## 10. Open Questions

| # | Question | Impact | Status |
|---|----------|--------|--------|
| 1 | Max offline duration before requiring re-auth? | Security | ❓ Needs decision |
| 2 | Should we support offline verification? | Workflow | ❓ Likely no (requires online) |
| 3 | How to handle device time changes? | Data integrity | ❓ Use server time as authority |
| 4 | Should we sync on WiFi only or any network? | Data usage | ❓ User preference |
| 5 | Max pending events before warning user? | UX | ❓ Suggest 100 |

---

## 11. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial offline sync design |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Audit corrections: work_date column, client-vs-server state separation, 'duplicate' sync result, camelCase internal types, overlap check on work_date |
