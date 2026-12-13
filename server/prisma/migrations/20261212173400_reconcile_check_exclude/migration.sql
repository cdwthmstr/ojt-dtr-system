-- Reconciliation migration for manually applied CHECK and EXCLUDE constraints
-- This migration is idempotent: it checks if constraints exist before adding them
-- Safe to run on both existing database (constraints already present) and fresh database

DO $$
BEGIN
  -- Add CHECK constraint: time_out > time_in when both present
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'attendance_records_time_range_check'
    AND conrelid = 'attendance_records'::regclass
  ) THEN
    ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_time_range_check"
    CHECK ("timeOut" IS NULL OR "timeIn" IS NULL OR "timeOut" > "timeIn");
  END IF;

  -- Add CHECK constraint: break_minutes >= 0
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'attendance_records_break_minutes_check'
    AND conrelid = 'attendance_records'::regclass
  ) THEN
    ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_break_minutes_check"
    CHECK ("breakMinutes" >= 0);
  END IF;

  -- Add EXCLUDE constraint: prevent overlapping shifts per intern
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'attendance_records_no_overlap'
    AND conrelid = 'attendance_records'::regclass
  ) THEN
    ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_no_overlap"
    EXCLUDE USING gist ("internId" WITH =, tstzrange("timeIn", "timeOut") WITH &&)
    WHERE ("timeIn" IS NOT NULL AND "timeOut" IS NOT NULL);
  END IF;
END $$;
