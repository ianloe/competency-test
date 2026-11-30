ALTER TABLE test_sessions DROP CONSTRAINT IF EXISTS test_sessions_status_check;
ALTER TABLE test_sessions
  ADD CONSTRAINT test_sessions_status_check
  CHECK (status IN ('in_progress', 'submitted', 'expired', 'voided'));

UPDATE test_sessions
  SET status = 'voided'
  WHERE status = 'in_progress';
