CREATE UNIQUE INDEX IF NOT EXISTS uq_test_sessions_active
  ON test_sessions (assignment_id, tier, COALESCE(role_id, '00000000-0000-0000-0000-000000000000'::uuid))
  WHERE status != 'voided';
