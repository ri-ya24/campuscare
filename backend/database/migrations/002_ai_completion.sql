-- CampusCare AI completion migration (safe to run more than once)
ALTER TABLE grievances
  ADD COLUMN IF NOT EXISTS ai_suggested_category VARCHAR(100),
  ADD COLUMN IF NOT EXISTS ai_category_confidence NUMERIC(5,4),
  ADD COLUMN IF NOT EXISTS ai_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS ai_verified_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS ai_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ai_duplicate_matches JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS dataset_source VARCHAR(20) NOT NULL DEFAULT 'live';

CREATE INDEX IF NOT EXISTS idx_grievances_ai_verified ON grievances(ai_verified);
CREATE INDEX IF NOT EXISTS idx_grievances_ai_priority ON grievances(ai_priority);

CREATE TABLE IF NOT EXISTS ai_prediction_audit (
  id BIGSERIAL PRIMARY KEY,
  grievance_id VARCHAR(50) REFERENCES grievances(id) ON DELETE CASCADE,
  prediction_type VARCHAR(30) NOT NULL,
  predicted_value VARCHAR(150),
  confidence NUMERIC(5,4),
  verified_value VARCHAR(150),
  verified_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_prediction_audit_grievance
  ON ai_prediction_audit(grievance_id);
