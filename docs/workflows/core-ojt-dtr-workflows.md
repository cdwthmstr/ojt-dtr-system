# Core OJT & DTR Workflow Diagrams

> **Document Status:** Phase 1.1 — Corrected after Validation Audit
> **Source:** OJT Cheatsheet, DTR System, Developer Handoff
> **Last Updated:** 2026-12-12

---

## 1. OJT Lifecycle Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    OJT LIFECYCLE                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PRE-OJT          DURING OJT          EVERY 250 HOURS    POST-OJT│
│  ────────         ──────────          ───────────────    ────────│
│                                                                 │
│  • Application    • Daily attendance  • DTR submission   • Final  │
│  • Documents      • Time tracking     • Activity report  reports │
│  • Endorsement    • Progress reports  • Evaluations      • Cert   │
│  • Placement      • Verification      • Checkpoints     • Exit   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Pre-OJT Workflow

### 2.1 Application & Placement Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Student  │     │ Adviser  │     │  School  │     │ Company  │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ 1. Prepare     │                │                │
     │    documents   │                │                │
     │    (Resume,    │                │                │
     │     Cover      │                │                │
     │     Letter)    │                │                │
     │                │                │                │
     │ 2. Submit to   │                │                │
     │    adviser     │                │                │
     │───────────────▶│                │                │
     │                │                │                │
     │                │ 3. Review &    │                │
     │                │    endorse     │                │
     │                │                │                │
     │                │ 4. Send        │                │
     │                │    Endorsement │                │
     │                │    Letter      │                │
     │                │───────────────▶│                │
     │                │                │                │
     │                │                │ 5. Coordinate  │
     │                │                │    with company │
     │                │                │───────────────▶│
     │                │                │                │
     │                │                │                │ 6. Review &
     │                │                │                │    accept
     │                │                │                │
     │                │ 7. Issue       │                │
     │                │    Certificate │                │
     │                │    of          │                │
     │                │    Acceptance  │                │
     │                │◀───────────────│                │
     │                │                │                │
     │ 8. Receive     │                │                │
     │    placement   │                │                │
     │    confirmation│                │                │
     │◀───────────────│                │                │
```

### 2.2 Pre-OJT Requirements Checklist

```
┌─────────────────────────────────────────────────────────────┐
│                    PRE-OJT CHECKLIST                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ☐ Resume                                                   │
│  ☐ Cover Letter                                             │
│  ☐ Certificate of Acceptance of Intern                      │
│  ☐ Receiving Copy of Letter of Endorsement                  │
│  ☐ Parent/Guardian's Consent and/or Waiver Form             │
│  ☐ Endorsement Letter from School/Adviser                   │
│  ☐ MOA/MOU between School and Company                       │
│  ☐ Internship Waiver Form                                   │
│                                                             │
│  ⚠️ Submit before internship starts                         │
│  ⚠️ Missing deadline may delay by one semester              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. During OJT Workflow

### 3.1 Daily Attendance Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Intern  │     │  System  │     │ Supervisor│    │  Adviser │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ 1. Arrive at   │                │                │
     │    work site   │                │                │
     │                │                │                │
     │ 2. Record      │                │                │
     │    Time In     │                │                │
     │───────────────▶│                │                │
     │                │                │                │
     │                │ 3. Store       │                │
     │                │    attendance  │                │
     │                │    event       │                │
     │                │                │                │
     │ 4. Work        │                │                │
     │    throughout  │                │                │
     │    day         │                │                │
     │                │                │                │
     │ 5. Record      │                │                │
     │    Time Out    │                │                │
     │───────────────▶│                │                │
     │                │                │                │
     │                │ 6. Calculate   │                │
     │                │    hours       │                │
     │                │    (pending    │                │
     │                │     verification)│               │
     │                │                │                │
     │                │ 7. Notify      │                │
     │                │    supervisor  │                │
     │                │───────────────▶│                │
     │                │                │                │
     │                │                │ 8. Review      │
     │                │                │    attendance  │
     │                │                │                │
     │                │                │ 9. Verify or   │
     │                │                │    reject      │
     │                │◀───────────────│                │
     │                │                │                │
     │                │ 10. Update     │                │
     │                │     status     │                │
     │                │     to         │                │
     │                │     verified   │                │
     │                │                │                │
     │ 11. Submit     │                │                │
     │     Daily      │                │                │
     │     Progress   │                │                │
     │     Report     │                │                │
     │───────────────────────────────────────────────▶│
     │                │                │                │
     │                │                │                │ 12. Review
     │                │                │                │     weekly
     │                │                │                │     reports
```

### 3.2 DTR Recording Flow (System)

```
┌─────────────────────────────────────────────────────────────────┐
│                    DTR RECORDING FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌────────┐│
│  │  Intern  │     │  Mobile  │     │  Backend │     │Database││
│  │  Action  │     │   App    │     │   API    │     │        ││
│  └────┬─────┘     └────┬─────┘     └────┬─────┘     └───┬────┘│
│       │                │                │               │     │
│       │ 1. Time In     │                │               │     │
│       │───────────────▶│                │               │     │
│       │                │                │               │     │
│       │                │ 2. Save local  │               │     │
│       │                │    (SQLite)    │               │     │
│       │                │    + queue     │               │     │
│       │                │                │               │     │
│       │                │ 3. POST /sync  │               │     │
│       │                │    /events     │               │     │
│       │                │───────────────▶│               │     │
│       │                │                │               │     │
│       │                │                │ 4. Validate   │     │
│       │                │                │    auth +     │     │
│       │                │                │    policy     │     │
│       │                │                │               │     │
│       │                │                │ 5. Create     │     │
│       │                │                │    record      │     │
│       │                │                │──────────────▶│     │
│       │                │                │               │     │
│       │                │ 6. Return      │               │     │
│       │                │    confirmation│               │     │
│       │                │◀───────────────│               │     │
│       │                │                │               │     │
│       │ 7. Show        │                │               │     │
│       │    "Time In    │                │               │     │
│       │    recorded"   │                │               │     │
│       │◀───────────────│                │               │     │
│       │                │                │               │     │
│       │    [Work throughout day]        │               │     │
│       │                │                │               │     │
│       │ 8. Time Out    │                │               │     │
│       │───────────────▶│                │               │     │
│       │                │                │               │     │
│       │                │ 9. Calculate   │               │     │
│       │                │    net hours   │               │     │
│       │                │    (pending)   │               │     │
│       │                │                │               │     │
│       │                │ 10. Update     │               │     │
│       │                │     status     │               │     │
│       │                │     to         │               │     │
│       │                │     pending    │               │     │
│       │                │     verification│              │     │
│       │                │                │               │     │
│       │ 11. Show       │                │               │     │
│       │     summary    │                │               │     │
│       │◀───────────────│                │               │     │
│       │                │                │               │     │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Verification Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    VERIFICATION WORKFLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌────────┐│
│  │Supervisor│     │  System  │     │  Backend │     │Database││
│  │          │     │          │     │   API    │     │        ││
│  └────┬─────┘     └────┬─────┘     └────┬─────┘     └───┬────┘│
│       │                │                │               │     │
│       │ 1. View        │                │               │     │
│       │    pending     │                │               │     │
│       │    records     │                │               │     │
│       │───────────────▶│                │               │     │
│       │                │                │               │     │
│       │                │ 2. GET         │               │     │
│       │                │    /attendance │               │     │
│       │                │    /pending    │               │     │
│       │                │───────────────▶│               │     │
│       │                │                │               │     │
│       │                │                │ 3. Query      │     │
│       │                │                │    pending    │     │
│       │                │                │    records    │     │
│       │                │                │──────────────▶│     │
│       │                │                │               │     │
│       │                │ 4. Return      │               │     │
│       │                │    list        │               │     │
│       │                │◀───────────────│               │     │
│       │                │                │               │     │
│       │ 5. Review      │                │               │     │
│       │    attendance  │                │               │     │
│       │    details     │                │               │     │
│       │                │                │               │     │
│       │ 6. Verify or   │                │               │     │
│       │    Reject      │                │               │     │
│       │───────────────▶│                │               │     │
│       │                │                │               │     │
│       │                │ 7. POST        │               │     │
│       │                │    /attendance │               │     │
│       │                │    /:id/verify │               │     │
│       │                │───────────────▶│               │     │
│       │                │                │               │     │
│       │                │                │ 8. Check      │     │
│       │                │                │    assignment │     │
│       │                │                │    + not self │     │
│       │                │                │               │     │
│       │                │                │ 9. Update     │     │
│       │                │                │    status     │     │
│       │                │                │──────────────▶│     │
│       │                │                │               │     │
│       │                │                │ 10. Write to  │     │
│       │                │                │     hour      │     │
│       │                │                │     ledger     │     │
│       │                │                │──────────────▶│     │
│       │                │                │               │     │
│       │                │ 11. Return     │               │     │
│       │                │     success    │               │     │
│       │                │◀───────────────│               │     │
│       │                │                │               │     │
│       │ 12. Show       │                │               │     │
│       │     verified   │                │               │     │
│       │◀───────────────│                │               │     │
│       │                │                │               │     │
└─────────────────────────────────────────────────────────────────┘
```

### 3.4 Correction Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    CORRECTION WORKFLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌────────┐│
│  │  Intern  │     │  System  │     │Supervisor│     │  Admin ││
│  │          │     │          │     │          │     │        ││
│  └────┬─────┘     └────┬─────┘     └────┬─────┘     └───┬────┘│
│       │                │                │               │     │
│       │ 1. Notice      │                │               │     │
│       │    error in    │                │               │     │
│       │    attendance  │                │               │     │
│       │                │                │               │     │
│       │ 2. Submit      │                │               │     │
│       │    correction  │                │               │     │
│       │    request     │                │               │     │
│       │───────────────▶│                │               │     │
│       │                │                │               │     │
│       │                │ 3. Create      │               │     │
│       │                │    adjustment  │               │     │
│       │                │    record      │               │     │
│       │                │                │               │     │
│       │                │ 4. Notify      │               │     │
│       │                │    supervisor  │               │     │
│       │                │───────────────▶│               │     │
│       │                │                │               │     │
│       │                │                │ 5. Review     │     │
│       │                │                │    request    │     │
│       │                │                │               │     │
│       │                │                │ 6. Approve or │     │
│       │                │                │    reject     │     │
│       │                │◀───────────────│               │     │
│       │                │                │               │     │
│       │                │ 7. Update      │               │     │
│       │                │    attendance  │               │     │
│       │                │    record      │               │     │
│       │                │    if approved │               │     │
│       │                │                │               │     │
│       │ 8. Notify      │                │               │     │
│       │    of result   │                │               │     │
│       │◀───────────────│                │               │     │
│       │                │                │               │     │
│       │                │ 9. Log to      │               │     │
│       │                │    audit trail │               │     │
│       │                │───────────────▶│               │     │
│       │                │                │               │     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Every 250 Hours Checkpoint Workflow

### 4.1 Checkpoint Process

```
┌─────────────────────────────────────────────────────────────────┐
│                 250-HOUR CHECKPOINT FLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  TRIGGER: Intern reaches 250 verified hours                     │
│                                                                 │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌────────┐│
│  │  System  │     │  Intern  │     │Supervisor│     │Adviser ││
│  └────┬─────┘     └────┬─────┘     └────┬─────┘     └───┬────┘│
│       │                │                │               │     │
│       │ 1. Detect      │                │               │     │
│       │    250 hours   │                │               │     │
│       │    reached     │                │               │     │
│       │                │                │               │     │
│       │ 2. Generate    │                │               │     │
│       │    checklist   │                │               │     │
│       │───────────────▶│                │               │     │
│       │                │                │               │     │
│       │                │ 3. Submit      │               │     │
│       │                │    required    │               │     │
│       │                │    documents   │               │     │
│       │                │    • DTR       │               │     │
│       │                │    • Attendance│               │     │
│       │                │      Sheet     │               │     │
│       │                │    • Activity  │               │     │
│       │                │      Report    │               │     │
│       │                │    • Evaluation│               │     │
│       │                │                │               │     │
│       │                │ 4. Submit to   │               │     │
│       │                │    supervisor  │               │     │
│       │                │───────────────▶│               │     │
│       │                │                │               │     │
│       │                │                │ 5. Review &   │     │
│       │                │                │    sign/seal  │     │
│       │                │                │    evaluation │     │
│       │                │                │               │     │
│       │                │                │ 6. Forward to │     │
│       │                │                │    adviser    │     │
│       │                │                │──────────────▶│     │
│       │                │                │               │     │
│       │                │                │               │ 7. Verify
│       │                │                │               │    hours
│       │                │                │               │    & docs
│       │                │                │               │     │
│       │                │ 8. Confirmation│               │     │
│       │                │    of         │               │     │
│       │                │    completion │               │     │
│       │◀───────────────│◀──────────────│◀──────────────│     │
│       │                │                │               │     │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 Required Documents at 250 Hours

| Document | Description | Required Signature |
|----------|-------------|-------------------|
| Daily Time Record (DTR) | Attendance records for period | Supervisor |
| Daily Attendance Sheet | Date, Time In/Out, Hours, Verified By, Noted By | Supervisor |
| Daily Activity Report | Date and Important Activities | Supervisor |
| Performance Evaluation | Knowledge & Skills ratings (1-5 scale) | Supervisor (signed & sealed) |

---

## 5. Post-OJT Workflow

### 5.1 Completion Process

```
┌─────────────────────────────────────────────────────────────────┐
│                    POST-OJT FLOW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌────────┐│
│  │  Intern  │     │  System  │     │  School  │     │Company ││
│  └────┬─────┘     └────┬─────┘     └────┬─────┘     └───┬────┘│
│       │                │                │               │     │
│       │ 1. Complete    │                │               │     │
│       │    required    │                │               │     │
│       │    hours       │                │               │     │
│       │                │                │               │     │
│       │ 2. Submit      │                │               │     │
│       │    final       │                │               │     │
│       │    documents   │                │               │     │
│       │───────────────▶│                │               │     │
│       │                │                │               │     │
│       │                │ 3. Verify      │               │     │
│       │                │    completeness│               │     │
│       │                │                │               │     │
│       │                │ 4. Generate    │               │     │
│       │                │    reports     │               │     │
│       │                │                │               │     │
│       │                │ 5. Submit to   │               │     │
│       │                │    school      │               │     │
│       │                │───────────────▶│               │     │
│       │                │                │               │     │
│       │                │                │ 6. Review &   │     │
│       │                │                │    process    │     │
│       │                │                │               │     │
│       │                │                │ 7. Issue      │     │
│       │                │                │    Certificate│     │
│       │                │                │    of         │     │
│       │                │                │    Completion │     │
│       │                │                │──────────────▶│     │
│       │                │                │               │     │
│       │ 8. Receive     │                │               │     │
│       │    certificate │                │               │     │
│       │    & complete  │                │               │     │
│       │    OJT         │                │               │     │
│       │◀───────────────│◀───────────────│◀──────────────│     │
│       │                │                │               │     │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Post-OJT Requirements

| Requirement | Description | Deadline |
|-------------|-------------|----------|
| Seminars/Webinars certificates | Proof of attendance | Before completion |
| Practicum Report 0–250 hours | First half report | After 250 hours |
| Practicum Report 251–500 hours | Second half report | After 500 hours |
| Photo/video documentation | Visual evidence | Throughout OJT |
| Certificate of Completion | Official completion cert | After all requirements |
| Integration Report | Summary of learning | Before completion |
| Exit Poll | Feedback survey | Before completion |

---

## 6. Attendance Rules (From Orientation Material)

> ⚠️ **IMPORTANT:** These rules are transcribed from supplied orientation material and are **NOT independently verified**. Confirm with adviser before implementing as fixed rules.

### 6.1 Stated Rules

| Rule | Value | Status |
|------|-------|--------|
| Maximum hours per day | 8 hours | ⚠️ Unverified |
| Maximum days per week | 5 days | ⚠️ Unverified |
| Weekend work | Not allowed | ⚠️ Unverified |
| Holiday work | Not allowed | ⚠️ Unverified |
| Overtime | Requires approval + company letter | ⚠️ Unverified |
| Lateness deduction | 1 min late = 30 min deduction | ⚠️ Unverified |
| Extended lateness | 31 min late = 1 hour deduction | ⚠️ Unverified |
| Verification | Adviser verifies rendered hours | ⚠️ Unverified |

### 6.2 Unresolved Questions

| # | Question | Impact |
|---|----------|--------|
| 1 | Is 8 hours presence or net working time? | Calculation logic |
| 2 | How are breaks recorded and deducted? | Calculation logic |
| 3 | What is the complete lateness formula? | Calculation logic |
| 4 | Are weekend/holiday shifts ever allowed? | Policy rules |
| 5 | How is overtime approved and calculated? | Workflow |
| 6 | Do interns record their own attendance? | Data source |
| 7 | What is the official DTR template? | Export format |
| 8 | What is the total hour target per batch? | Reporting |

---

## 7. Role-Based Workflow Summary

### 7.1 Intern Workflow

```
Register → Submit Documents → Record Attendance → Submit Reports → Complete OJT
    │           │                  │                  │              │
    │           │                  │                  │              │
    ▼           ▼                  ▼                  ▼              ▼
 Profile    Pre-OJT Checklist   Daily DTR        Weekly DPR      Final
 Setup      Verification        Recording        Submission     Documents
```

### 7.2 Supervisor Workflow

```
Login → View Assigned Interns → Review Attendance → Verify/Reject → Evaluate
   │           │                      │                  │              │
   │           │                      │                  │              │
   ▼           ▼                      ▼                  ▼              ▼
 Dashboard   Intern List          Pending Queue       Approve/       Performance
             & Status             Review             Reject         Evaluation
```

### 7.3 Coordinator Workflow

```
Login → Manage Batches → Monitor Attendance → Review Exceptions → Export Reports
   │           │              │                  │                  │
   │           │              │                  │                  │
   ▼           ▼              ▼                  ▼                  ▼
 Dashboard   Batch Setup     Organization      Policy Config      PDF/CSV
             & Assignment    Overview          Management         Exports
```

### 7.4 Admin Workflow

```
Login → System Config → User Management → Role Assignment → Audit Review
   │           │              │                │              │
   │           │              │                │              │
   ▼           ▼              ▼                ▼              ▼
 Dashboard   Settings       Create Users     Assign Roles   View Logs
             Backup         Manage Access    Permissions    System Health
```

---

## 8. Integration Points

### 8.1 External Systems

| System | Integration | Purpose |
|--------|-------------|---------|
| **Google OAuth** | OIDC | User authentication |
| **School System** | Manual/CSV | Student data import (future) |
| **Company HR** | Manual/API | Employee data (future) |
| **Email Service** | SMTP/API | Notifications |
| **File Storage** | S3 API | Document storage |

### 8.2 Data Flow Between Modules

```
Authentication → User Management → Organization → Attendance → Verification → Reports
       │               │              │              │            │            │
       │               │              │              │            │            │
       ▼               ▼              ▼              ▼            ▼            ▼
    Sessions      Profiles       Batches        Records      Approvals    Exports
    Tokens        Roles          Sites          Events       Ledger       PDFs
```

---

## 9. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-12 | Devin (Phase 1) | Initial workflow diagrams |
| 1.1 | 2026-12-12 | Devin (Phase 1.1) | Audit corrections: aligned status names with split state model (client sync vs server verification), `in_progress` state, `break_start`/`break_end` events, `work_date` + `TIMESTAMPTZ` usage |
