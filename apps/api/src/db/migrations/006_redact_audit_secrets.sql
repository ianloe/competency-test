UPDATE audit_logs
SET
  before_json = CASE
    WHEN before_json IS NOT NULL
    THEN before_json - 'password' - 'password_hash' - 'totp_secret' - 'token' - 'secret' - 'public_key'
    ELSE NULL
  END,
  after_json = CASE
    WHEN after_json IS NOT NULL
    THEN after_json - 'password' - 'password_hash' - 'totp_secret' - 'token' - 'secret' - 'public_key'
    ELSE NULL
  END;
