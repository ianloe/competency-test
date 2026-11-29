CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Migration tracking
CREATE TABLE IF NOT EXISTS schema_migrations (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL UNIQUE,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Framework versioning & thresholds
CREATE TABLE IF NOT EXISTS framework_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_number INT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  scoring_thresholds_json JSONB NOT NULL DEFAULT '{"level1MinPct": 40, "level2MinPct": 60, "level3MinPct": 80}'::jsonb,
  published_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Job roles (editable by admin)
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_critical BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Competencies (core and vertical)
CREATE TABLE IF NOT EXISTS competencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier TEXT NOT NULL CHECK (tier IN ('core', 'vertical')),
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  weight NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  display_order INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tier, role_id, slug)
);

-- Observable behavioural indicators (Levels 1 to 4)
CREATE TABLE IF NOT EXISTS behavioural_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  level INT NOT NULL CHECK (level BETWEEN 1 AND 4),
  indicator_text TEXT NOT NULL,
  UNIQUE (competency_id, level)
);

-- Target levels per role & competency (seeded as DRAFT)
CREATE TABLE IF NOT EXISTS role_competency_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  framework_version_id UUID NOT NULL REFERENCES framework_versions(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  target_level INT NOT NULL CHECK (target_level BETWEEN 0 AND 4),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved')),
  updated_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (framework_version_id, role_id, competency_id)
);

-- Users & access roles
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  staff_code TEXT UNIQUE,
  department_function TEXT NOT NULL DEFAULT 'Digital & Technology',
  manager_id UUID REFERENCES users(id) ON DELETE SET NULL,
  primary_role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
  secondary_role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_anonymised BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_access_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  access_role TEXT NOT NULL CHECK (access_role IN ('staff', 'manager', 'sme_reviewer', 'admin', 'leadership')),
  PRIMARY KEY (user_id, access_role)
);

CREATE TABLE IF NOT EXISTS pdpa_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  policy_version TEXT NOT NULL,
  purpose_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Question bank
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier TEXT NOT NULL CHECK (tier IN ('core', 'vertical')),
  role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  level INT NOT NULL CHECK (level BETWEEN 1 AND 3),
  type TEXT NOT NULL CHECK (type IN ('single_best', 'multiple_select', 'ordering', 'written_scenario')),
  stem TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  rubric_json JSONB,
  rationale TEXT NOT NULL DEFAULT '',
  source_reference TEXT NOT NULL DEFAULT '',
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'retired')),
  version INT NOT NULL DEFAULT 1,
  is_ai_drafted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Assessment cycles & assignments
CREATE TABLE IF NOT EXISTS assessment_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  framework_version_id UUID NOT NULL REFERENCES framework_versions(id),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'closed')),
  retention_days INT NOT NULL DEFAULT 730,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES assessment_cycles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  primary_role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
  secondary_role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  UNIQUE (cycle_id, user_id)
);

-- Test sessions & responses
CREATE TABLE IF NOT EXISTS test_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES assessment_assignments(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('core', 'vertical')),
  role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired')),
  question_order_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  framework_version_id UUID NOT NULL REFERENCES framework_versions(id)
);

CREATE TABLE IF NOT EXISTS test_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
  selected_answer_json JSONB,
  written_text TEXT,
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  points_earned NUMERIC(6,2),
  points_available NUMERIC(6,2),
  answered_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (session_id, question_id)
);

-- Written evaluations (AI proposal + human confirmation)
CREATE TABLE IF NOT EXISTS written_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  response_id UUID NOT NULL UNIQUE REFERENCES test_responses(id) ON DELETE CASCADE,
  ai_proposed_score NUMERIC(4,2),
  ai_proposed_rationale TEXT,
  ai_model_used TEXT,
  human_score NUMERIC(4,2),
  human_comments TEXT,
  reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ai_proposed', 'confirmed', 'overridden')),
  reviewed_at TIMESTAMPTZ
);

-- Three separate signals & Level 4 validation
CREATE TABLE IF NOT EXISTS competency_test_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES assessment_assignments(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  points_earned NUMERIC(6,2) NOT NULL,
  points_available NUMERIC(6,2) NOT NULL,
  percentage NUMERIC(5,2) NOT NULL,
  assessed_level INT NOT NULL CHECK (assessed_level BETWEEN 0 AND 3),
  is_indicative BOOLEAN NOT NULL DEFAULT TRUE,
  framework_version_id UUID NOT NULL REFERENCES framework_versions(id),
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (assignment_id, competency_id)
);

CREATE TABLE IF NOT EXISTS self_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES assessment_assignments(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 0 AND 4),
  evidence_note TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (assignment_id, competency_id)
);

CREATE TABLE IF NOT EXISTS manager_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES assessment_assignments(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  manager_id UUID REFERENCES users(id) ON DELETE SET NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 0 AND 4),
  comments TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (assignment_id, competency_id)
);

CREATE TABLE IF NOT EXISTS level4_validations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES assessment_assignments(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES competencies(id) ON DELETE CASCADE,
  evidence_summary TEXT NOT NULL,
  manager_id UUID REFERENCES users(id) ON DELETE SET NULL,
  manager_approved_at TIMESTAMPTZ,
  reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewer_approved_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  decision_notes TEXT NOT NULL DEFAULT '',
  UNIQUE (assignment_id, competency_id)
);

-- Audit logs & exports
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before_json JSONB,
  after_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS export_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  export_type TEXT NOT NULL,
  scope_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  file_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
