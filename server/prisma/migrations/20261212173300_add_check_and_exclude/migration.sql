-- CHECK constraint: time_out > time_in when both present
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_time_range_check"
CHECK ("timeOut" IS NULL OR "timeIn" IS NULL OR "timeOut" > "timeIn");

-- CHECK constraint: break_minutes >= 0
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_break_minutes_check"
CHECK ("breakMinutes" >= 0);

-- EXCLUDE constraint: prevent overlapping shifts per intern
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_no_overlap"
EXCLUDE USING gist ("internId" WITH =, tstzrange("timeIn", "timeOut") WITH &&)
WHERE ("timeIn" IS NOT NULL AND "timeOut" IS NOT NULL);
