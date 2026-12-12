-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50),
    "passwordHash" VARCHAR(255),
    "firstName" VARCHAR(100) NOT NULL,
    "lastName" VARCHAR(100) NOT NULL,
    "googleId" VARCHAR(255),
    "avatarUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMPTZ,
    "lastLoginAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,
    "deletedAt" TIMESTAMPTZ,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "permissions" JSONB NOT NULL,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "roleId" UUID NOT NULL,
    "assignedBy" UUID,
    "assignedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "token" VARCHAR(255) NOT NULL,
    "deviceInfo" JSONB,
    "ipAddress" INET,
    "userAgent" TEXT,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastActivityAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "address" TEXT,
    "contactEmail" VARCHAR(255),
    "contactPhone" VARCHAR(50),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "headUserId" UUID,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "internship_sites" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "address" TEXT,
    "contactPerson" VARCHAR(255),
    "contactEmail" VARCHAR(255),
    "contactPhone" VARCHAR(50),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "internship_sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "batches" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE,
    "totalHoursRequired" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "intern_profiles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "studentId" VARCHAR(100) NOT NULL,
    "departmentId" UUID,
    "batchId" UUID,
    "siteId" UUID,
    "supervisorId" UUID,
    "startDate" DATE,
    "endDate" DATE,
    "status" VARCHAR(50) NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "intern_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supervisor_profiles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "employeeId" VARCHAR(100),
    "departmentId" UUID,
    "siteId" UUID,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "supervisor_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coordinator_profiles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "employeeId" VARCHAR(100),
    "departmentId" UUID,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "coordinator_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "batch_coordinators" (
    "id" UUID NOT NULL,
    "batchId" UUID NOT NULL,
    "coordinatorId" UUID NOT NULL,
    "assignedBy" UUID,
    "assignedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMPTZ,

    CONSTRAINT "batch_coordinators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supervisor_assignments" (
    "id" UUID NOT NULL,
    "internId" UUID NOT NULL,
    "supervisorId" UUID NOT NULL,
    "siteId" UUID,
    "assignedBy" UUID,
    "assignedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMPTZ,
    "endReason" TEXT,

    CONSTRAINT "supervisor_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_records" (
    "id" UUID NOT NULL,
    "internId" UUID NOT NULL,
    "workDate" DATE NOT NULL,
    "timeIn" TIMESTAMPTZ,
    "timeOut" TIMESTAMPTZ,
    "breakMinutes" INTEGER NOT NULL DEFAULT 0,
    "breakStart" TIMESTAMPTZ,
    "breakEnd" TIMESTAMPTZ,
    "notes" TEXT,
    "status" VARCHAR(50) NOT NULL DEFAULT 'in_progress',
    "rawHours" DECIMAL(5,2),
    "netHours" DECIMAL(5,2),
    "regularHours" DECIMAL(5,2),
    "overtimeHours" DECIMAL(5,2),
    "verifiedHours" DECIMAL(5,2),
    "policyVersionId" UUID,
    "verifiedBy" UUID,
    "verifiedAt" TIMESTAMPTZ,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,
    "deletedAt" TIMESTAMPTZ,

    CONSTRAINT "attendance_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_events" (
    "id" UUID NOT NULL,
    "attendanceRecordId" UUID NOT NULL,
    "eventType" VARCHAR(50) NOT NULL,
    "eventTimestamp" TIMESTAMPTZ NOT NULL,
    "deviceTimestamp" TIMESTAMPTZ,
    "serverTimestamp" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clientEventId" VARCHAR(255),
    "payload" JSONB,
    "createdBy" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_adjustments" (
    "id" UUID NOT NULL,
    "attendanceRecordId" UUID NOT NULL,
    "adjustmentType" VARCHAR(50) NOT NULL,
    "reason" TEXT NOT NULL,
    "originalValues" JSONB NOT NULL,
    "newValues" JSONB NOT NULL,
    "requestedBy" UUID NOT NULL,
    "requestedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedBy" UUID,
    "reviewedAt" TIMESTAMPTZ,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "attendance_adjustments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_verifications" (
    "id" UUID NOT NULL,
    "attendanceRecordId" UUID NOT NULL,
    "verifierId" UUID NOT NULL,
    "verificationType" VARCHAR(50) NOT NULL,
    "comments" TEXT,
    "verifiedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hour_ledger" (
    "id" UUID NOT NULL,
    "internId" UUID NOT NULL,
    "attendanceRecordId" UUID,
    "entryType" VARCHAR(50) NOT NULL,
    "hours" DECIMAL(5,2) NOT NULL,
    "description" TEXT,
    "policyVersionId" UUID,
    "createdBy" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reversedAt" TIMESTAMPTZ,
    "reversedBy" UUID,

    CONSTRAINT "hour_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "policies" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "policyType" VARCHAR(50) NOT NULL,
    "scope" VARCHAR(50) NOT NULL,
    "scopeId" UUID,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "policy_versions" (
    "id" UUID NOT NULL,
    "policyId" UUID NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "rules" JSONB NOT NULL,
    "effectiveFrom" DATE NOT NULL,
    "effectiveTo" DATE,
    "createdBy" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedBy" UUID,
    "approvedAt" TIMESTAMPTZ,

    CONSTRAINT "policy_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" UUID NOT NULL,
    "internId" UUID NOT NULL,
    "documentType" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "submittedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedBy" UUID,
    "reviewedAt" TIMESTAMPTZ,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,
    "deletedAt" TIMESTAMPTZ,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "requirements_checklist" (
    "id" UUID NOT NULL,
    "internId" UUID NOT NULL,
    "requirementType" VARCHAR(50) NOT NULL,
    "requirementName" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "dueDate" DATE,
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "documentId" UUID,
    "completedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "requirements_checklist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "action" VARCHAR(100) NOT NULL,
    "entityType" VARCHAR(50) NOT NULL,
    "entityId" UUID,
    "oldValues" JSONB,
    "newValues" JSONB,
    "ipAddress" INET,
    "userAgent" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registered_devices" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "deviceId" VARCHAR(255) NOT NULL,
    "platform" VARCHAR(20) NOT NULL,
    "appVersion" VARCHAR(50) NOT NULL,
    "deviceName" VARCHAR(255),
    "osVersion" VARCHAR(50),
    "lastSyncAt" TIMESTAMPTZ,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "registered_devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_metadata" (
    "id" UUID NOT NULL,
    "clientEventId" VARCHAR(255) NOT NULL,
    "serverEventId" UUID,
    "deviceId" VARCHAR(255) NOT NULL,
    "userId" UUID NOT NULL,
    "syncStatus" VARCHAR(50) NOT NULL,
    "deviceTimestamp" TIMESTAMPTZ NOT NULL,
    "serverTimestamp" TIMESTAMPTZ,
    "payload" JSONB NOT NULL,
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "syncedAt" TIMESTAMPTZ,

    CONSTRAINT "sync_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_activities" (
    "id" UUID NOT NULL,
    "internId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "description" TEXT NOT NULL,
    "hoursSpent" DECIMAL(4,2),
    "supervisorNotes" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "daily_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "performance_evaluations" (
    "id" UUID NOT NULL,
    "internId" UUID NOT NULL,
    "supervisorId" UUID NOT NULL,
    "evaluationPeriod" VARCHAR(50) NOT NULL,
    "knowledgeScore" DECIMAL(6,2),
    "skillsScore" DECIMAL(6,2),
    "overallScore" DECIMAL(6,2),
    "knowledgeRating" SMALLINT,
    "skillsRating" SMALLINT,
    "overallRating" SMALLINT,
    "comments" TEXT,
    "evaluatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "performance_evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "body" TEXT,
    "entityType" VARCHAR(50),
    "entityId" UUID,
    "channel" VARCHAR(20) NOT NULL DEFAULT 'in_app',
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "usedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_verification_tokens" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "usedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_verification_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invitation_tokens" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "roleName" VARCHAR(50),
    "invitedBy" UUID,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "usedAt" TIMESTAMPTZ,
    "acceptedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invitation_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_googleId_key" ON "users"("googleId");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_googleId_idx" ON "users"("googleId");

-- CreateIndex
CREATE INDEX "users_isActive_idx" ON "users"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "user_roles_userId_roleId_key" ON "user_roles"("userId", "roleId");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_key" ON "sessions"("token");

-- CreateIndex
CREATE INDEX "sessions_token_idx" ON "sessions"("token");

-- CreateIndex
CREATE INDEX "sessions_userId_idx" ON "sessions"("userId");

-- CreateIndex
CREATE INDEX "sessions_expiresAt_idx" ON "sessions"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_code_key" ON "organizations"("code");

-- CreateIndex
CREATE UNIQUE INDEX "departments_organizationId_code_key" ON "departments"("organizationId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "intern_profiles_userId_key" ON "intern_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "intern_profiles_studentId_key" ON "intern_profiles"("studentId");

-- CreateIndex
CREATE INDEX "intern_profiles_userId_idx" ON "intern_profiles"("userId");

-- CreateIndex
CREATE INDEX "intern_profiles_batchId_idx" ON "intern_profiles"("batchId");

-- CreateIndex
CREATE INDEX "intern_profiles_supervisorId_idx" ON "intern_profiles"("supervisorId");

-- CreateIndex
CREATE UNIQUE INDEX "supervisor_profiles_userId_key" ON "supervisor_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "supervisor_profiles_employeeId_key" ON "supervisor_profiles"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "coordinator_profiles_userId_key" ON "coordinator_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "coordinator_profiles_employeeId_key" ON "coordinator_profiles"("employeeId");

-- CreateIndex
CREATE INDEX "batch_coordinators_batchId_idx" ON "batch_coordinators"("batchId");

-- CreateIndex
CREATE INDEX "batch_coordinators_coordinatorId_idx" ON "batch_coordinators"("coordinatorId");

-- CreateIndex
CREATE INDEX "supervisor_assignments_internId_idx" ON "supervisor_assignments"("internId");

-- CreateIndex
CREATE INDEX "supervisor_assignments_supervisorId_idx" ON "supervisor_assignments"("supervisorId");

-- CreateIndex
CREATE INDEX "supervisor_assignments_internId_supervisorId_idx" ON "supervisor_assignments"("internId", "supervisorId");

-- CreateIndex
CREATE INDEX "attendance_records_internId_idx" ON "attendance_records"("internId");

-- CreateIndex
CREATE INDEX "attendance_records_workDate_idx" ON "attendance_records"("workDate");

-- CreateIndex
CREATE INDEX "attendance_records_status_idx" ON "attendance_records"("status");

-- CreateIndex
CREATE INDEX "attendance_records_internId_workDate_idx" ON "attendance_records"("internId", "workDate");

-- CreateIndex
CREATE INDEX "attendance_records_internId_timeIn_timeOut_idx" ON "attendance_records"("internId", "timeIn", "timeOut");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_events_clientEventId_key" ON "attendance_events"("clientEventId");

-- CreateIndex
CREATE INDEX "attendance_events_attendanceRecordId_idx" ON "attendance_events"("attendanceRecordId");

-- CreateIndex
CREATE INDEX "attendance_events_clientEventId_idx" ON "attendance_events"("clientEventId");

-- CreateIndex
CREATE INDEX "attendance_events_eventTimestamp_idx" ON "attendance_events"("eventTimestamp");

-- CreateIndex
CREATE INDEX "attendance_adjustments_attendanceRecordId_idx" ON "attendance_adjustments"("attendanceRecordId");

-- CreateIndex
CREATE INDEX "attendance_adjustments_status_idx" ON "attendance_adjustments"("status");

-- CreateIndex
CREATE INDEX "attendance_adjustments_requestedBy_idx" ON "attendance_adjustments"("requestedBy");

-- CreateIndex
CREATE INDEX "attendance_verifications_attendanceRecordId_idx" ON "attendance_verifications"("attendanceRecordId");

-- CreateIndex
CREATE INDEX "attendance_verifications_verifierId_idx" ON "attendance_verifications"("verifierId");

-- CreateIndex
CREATE INDEX "hour_ledger_internId_idx" ON "hour_ledger"("internId");

-- CreateIndex
CREATE INDEX "hour_ledger_attendanceRecordId_idx" ON "hour_ledger"("attendanceRecordId");

-- CreateIndex
CREATE INDEX "hour_ledger_entryType_idx" ON "hour_ledger"("entryType");

-- CreateIndex
CREATE INDEX "hour_ledger_createdAt_idx" ON "hour_ledger"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "policy_versions_policyId_versionNumber_key" ON "policy_versions"("policyId", "versionNumber");

-- CreateIndex
CREATE INDEX "documents_internId_idx" ON "documents"("internId");

-- CreateIndex
CREATE INDEX "documents_documentType_idx" ON "documents"("documentType");

-- CreateIndex
CREATE INDEX "documents_status_idx" ON "documents"("status");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_entityId_idx" ON "audit_logs"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE UNIQUE INDEX "registered_devices_deviceId_key" ON "registered_devices"("deviceId");

-- CreateIndex
CREATE INDEX "registered_devices_userId_idx" ON "registered_devices"("userId");

-- CreateIndex
CREATE INDEX "registered_devices_deviceId_idx" ON "registered_devices"("deviceId");

-- CreateIndex
CREATE UNIQUE INDEX "sync_metadata_clientEventId_key" ON "sync_metadata"("clientEventId");

-- CreateIndex
CREATE INDEX "sync_metadata_clientEventId_idx" ON "sync_metadata"("clientEventId");

-- CreateIndex
CREATE INDEX "sync_metadata_userId_idx" ON "sync_metadata"("userId");

-- CreateIndex
CREATE INDEX "sync_metadata_syncStatus_idx" ON "sync_metadata"("syncStatus");

-- CreateIndex
CREATE INDEX "sync_metadata_deviceId_idx" ON "sync_metadata"("deviceId");

-- CreateIndex
CREATE INDEX "daily_activities_internId_idx" ON "daily_activities"("internId");

-- CreateIndex
CREATE INDEX "daily_activities_date_idx" ON "daily_activities"("date");

-- CreateIndex
CREATE INDEX "notifications_userId_isRead_createdAt_idx" ON "notifications"("userId", "isRead", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "notifications_entityType_entityId_idx" ON "notifications"("entityType", "entityId");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_tokenHash_key" ON "password_reset_tokens"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "email_verification_tokens_tokenHash_key" ON "email_verification_tokens"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "invitation_tokens_tokenHash_key" ON "invitation_tokens"("tokenHash");
