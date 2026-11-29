import { useState } from 'react';
import { startAuthentication } from '@simplewebauthn/browser';

interface Props {
  onSuccess: () => void;
}

export default function LoginScreen({ onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign-in failed.');

      if (data.requires2fa) {
        setChallengeId(data.challengeId);
      } else {
        onSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeId) return;
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ challengeId, code: totpCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '2FA verification failed.');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : '2FA verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeyLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const optRes = await fetch('/api/auth/passkey/login-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim() || undefined })
      });
      const options = await optRes.json();
      if (!optRes.ok) throw new Error(options.error || 'Could not start passkey sign-in.');

      const assertion = await startAuthentication({ optionsJSON: options });
      const verRes = await fetch('/api/auth/passkey/login-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ challengeId: options.challengeId, response: assertion })
      });
      const verData = await verRes.json();
      if (!verRes.ok) throw new Error(verData.error || 'Passkey sign-in failed.');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Passkey sign-in cancelled or failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        background: 'var(--bg)'
      }}
    >
      <main style={{ width: '100%', maxWidth: 440 }}>
        <div className="card">
          <div
            style={{
              background: '#0b1320',
              padding: '12px 16px',
              borderRadius: 8,
              marginBottom: 14,
              textAlign: 'center'
            }}
          >
            <img
              src="/logo.png"
              alt="Tactics Solutions Competency Test"
              style={{ maxWidth: '100%', height: 56, width: 'auto', display: 'inline-block' }}
            />
          </div>
          <h1 className="app-title" style={{ marginBottom: 4 }}>
            D&amp;T Competency Platform
          </h1>
          <p className="app-subtitle" style={{ marginBottom: 18 }}>
            Sign in to access your assessments, ratings and reports.
          </p>

          {error && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 6,
                background: '#ffebe9',
                border: '1px solid #ff8182',
                color: '#82071e',
                marginBottom: 14,
                fontSize: '0.9rem'
              }}
            >
              {error}
            </div>
          )}

          {!challengeId ? (
            <>
              <form onSubmit={handlePasswordLogin}>
                <div style={{ marginBottom: 12 }}>
                  <label htmlFor="login-email">Corporate Email</label>
                  <input
                    id="login-email"
                    type="text"
                    required
                    autoComplete="username webauthn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.org"
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      fontSize: '0.9rem'
                    }}
                  />
                </div>
                <button type="submit" className="btn" style={{ width: '100%' }} disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <div style={{ textAlign: 'center', margin: '14px 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                or
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                disabled={loading}
                onClick={handlePasskeyLogin}
              >
                Sign in with Passkey (Touch ID / Face ID / Security Key)
              </button>
            </>
          ) : (
            <form onSubmit={handleVerify2fa}>
              <p style={{ fontSize: '0.9rem', marginTop: 0 }}>
                Enter the 6-digit verification code from your authenticator app.
              </p>
              <div style={{ marginBottom: 14 }}>
                <label htmlFor="login-totp">2FA Verification Code</label>
                <input
                  id="login-totp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  required
                  autoFocus
                  placeholder="123456"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                />
              </div>
              <div className="inline-controls">
                <button type="submit" className="btn" disabled={loading} style={{ flex: 1 }}>
                  Verify &amp; Sign In
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setChallengeId(null);
                    setTotpCode('');
                  }}
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
