-- Base AI prediction columns (safe to run more than once).
-- Needed on a fresh database: schema.sql does not create them, and
-- 002_ai_completion.sql builds on top of them.
ALTER TABLE grievances
  ADD COLUMN IF NOT EXISTS ai_suggested_department_id INTEGER REFERENCES departments(id),
  ADD COLUMN IF NOT EXISTS ai_priority VARCHAR(20),
  ADD COLUMN IF NOT EXISTS ai_department_confidence NUMERIC(5,4),
  ADD COLUMN IF NOT EXISTS ai_priority_confidence NUMERIC(5,4);
