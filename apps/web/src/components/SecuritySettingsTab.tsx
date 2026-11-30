import { useEffect, useState, useCallback } from 'react';
import { startRegistration } from '@simplewebauthn/browser';

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  currentUser: { displayName: string; email: string };
  onProfileUpdated: () => void;
}

export default function SecuritySettingsTab({ apiFetch, currentUser, onProfileUpdated }: Props) {
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [email, setEmail] = useState(currentUser.email);
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [passkeys, setPasskeys] = useState<{ id: string; label: string; created_at: string }[]>([]);
  const [setupData, setSetupData] = useState<{ secret: string; otpauthUri: string; qrDataUrl?: string } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [twoFaCurrentPassword, setTwoFaCurrentPassword] = useState('');
  const [pkLabel, setPkLabel] = useState('My Device Passkey');
  const [pkCurrentPassword, setPkCurrentPassword] = useState('');
  const [pwCurrentPassword, setPwCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await apiFetch('/api/auth/security');
      setTotpEnabled(data.totpEnabled);
      setPasskeys(data.passkeys || []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load security settings.');
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStart2fa = async () => {
    setMsg('');
    setErr('');
    try {
      const data = await apiFetch('/api/auth/2fa/setup', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: twoFaCurrentPassword })
      });
      setTwoFaCurrentPassword('');
      setSetupData(data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to start 2FA setup.');
    }
  };

  const handleEnable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/auth/2fa/enable', {
        method: 'POST',
        body: JSON.stringify({ code: totpCode })
      });
      setSetupData(null);
      setTotpCode('');
      setMsg('Two-factor authentication (2FA) enabled.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Invalid 2FA code.');
    }
  };

  const handleDisable2fa = async () => {
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: twoFaCurrentPassword })
      });
      setTwoFaCurrentPassword('');
      setMsg('Two-factor authentication disabled.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to disable 2FA.');
    }
  };

  const handleRegisterPasskey = async () => {
    setMsg('');
    setErr('');
    try {
      const options = await apiFetch('/api/auth/passkey/register-options', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: pkCurrentPassword })
      });
      const attResp = await startRegistration({ optionsJSON: options });
      await apiFetch('/api/auth/passkey/register-verify', {
        method: 'POST',
        body: JSON.stringify({ response: attResp, label: pkLabel || 'Passkey' })
      });
      setPkCurrentPassword('');
      setMsg('Passkey registered successfully.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Passkey registration cancelled or failed.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: pwCurrentPassword, newPassword })
      });
      setPwCurrentPassword('');
      setNewPassword('');
      setMsg('Password updated.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to update password.');
    }
  };

  return (
    <section aria-label="Account and Security">
      {msg && (
        <div className="card" role="status" style={{ borderColor: '#4ac26b', background: '#dafbe1' }}>
          {msg}
        </div>
      )}
      {err && (
        <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
          {err}
        </div>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>My Profile</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setMsg('');
            setErr('');
            try {
              await apiFetch('/api/auth/profile', {
                method: 'PATCH',
                body: JSON.stringify({ displayName, email })
              });
              setMsg('Profile updated.');
              onProfileUpdated();
            } catch (error) {
              setErr(error instanceof Error ? error.message : 'Failed to update profile.');
            }
          }}
        >
          <div className="grid-2">
            <div>
              <label htmlFor="prof-name">Display Name</label>
              <input
                id="prof-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="prof-email">Email Address</label>
              <input
                id="prof-email"
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="submit" className="btn">
              Save Profile
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: '0 0 4px 0' }}>Passkeys (WebAuthn / FIDO2)</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Register a passkey (Touch ID, Face ID, Windows Hello or hardware key) for passwordless sign-in.
            </p>
          </div>
          <span className="badge">{passkeys.length} registered</span>
        </div>

        <div className="inline-controls" style={{ marginTop: 14 }}>
          <input
            type="text"
            value={pkLabel}
            onChange={(e) => setPkLabel(e.target.value)}
            placeholder="Passkey label (e.g. Work MacBook)"
            style={{ maxWidth: 240 }}
            aria-label="Passkey label"
          />
          <input
            type="password"
            value={pkCurrentPassword}
            onChange={(e) => setPkCurrentPassword(e.target.value)}
            placeholder="Current password"
            autoComplete="current-password"
            style={{ maxWidth: 220 }}
            aria-label="Current password for passkey actions"
          />
          <button type="button" className="btn" onClick={handleRegisterPasskey}>
            Register New Passkey
          </button>
        </div>

        {passkeys.length > 0 && (
          <table style={{ marginTop: 14 }}>
            <thead>
              <tr>
                <th>Label</th>
                <th>Added</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {passkeys.map((pk) => (
                <tr key={pk.id}>
                  <td><strong>{pk.label}</strong></td>
                  <td>{new Date(pk.created_at).toLocaleDateString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={async () => {
                        setMsg('');
                        setErr('');
                        try {
                          await apiFetch(`/api/auth/passkey/${pk.id}`, {
                            method: 'DELETE',
                            headers: { 'x-current-password': pkCurrentPassword }
                          });
                          setPkCurrentPassword('');
                          setMsg('Passkey removed.');
                          await load();
                        } catch (e) {
                          setErr(e instanceof Error ? e.message : 'Failed to remove passkey.');
                        }
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: '0 0 4px 0' }}>Two-Factor Authentication (TOTP Authenticator)</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Require a 6-digit code from Google Authenticator, 1Password or Authy when signing in with a password.
            </p>
          </div>
          <span className={`badge ${totpEnabled ? 'badge-approved' : 'badge-draft'}`}>
            {totpEnabled ? 'Enabled' : 'Disabled'}
          </span>
        </div>

        <div style={{ marginTop: 14 }}>
          {totpEnabled ? (
            <div className="inline-controls">
              <input
                type="password"
                value={twoFaCurrentPassword}
                onChange={(e) => setTwoFaCurrentPassword(e.target.value)}
                placeholder="Current password"
                autoComplete="current-password"
                style={{ maxWidth: 220 }}
                aria-label="Current password to disable 2FA"
              />
              <button type="button" className="btn btn-secondary" onClick={handleDisable2fa}>
                Disable 2FA
              </button>
            </div>
          ) : !setupData ? (
            <div className="inline-controls">
              <input
                type="password"
                value={twoFaCurrentPassword}
                onChange={(e) => setTwoFaCurrentPassword(e.target.value)}
                placeholder="Current password"
                autoComplete="current-password"
                style={{ maxWidth: 220 }}
                aria-label="Current password to set up 2FA"
              />
              <button type="button" className="btn" onClick={handleStart2fa}>
                Set Up 2FA
              </button>
            </div>
          ) : (
            <form onSubmit={handleEnable2fa} className="indicator-box">
              <p style={{ marginTop: 0 }}>
                Scan this QR code with Google Authenticator, 1Password or Authy:
              </p>
              {setupData.qrDataUrl && (
                <div style={{ margin: '10px 0' }}>
                  <img
                    src={setupData.qrDataUrl}
                    alt="2FA Authenticator QR Code"
                    width={200}
                    height={200}
                    style={{ border: '1px solid var(--border)', borderRadius: 6, background: '#fff' }}
                  />
                </div>
              )}
              <p style={{ fontSize: '0.85rem' }}>
                Or enter this secret key manually: <code>{setupData.secret}</code>
              </p>
              <div className="inline-controls">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  required
                  placeholder="Enter 6-digit code"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  style={{ maxWidth: 180 }}
                />
                <button type="submit" className="btn">
                  Verify &amp; Enable 2FA
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Change Password</h2>
        <form onSubmit={handleChangePassword} className="inline-controls">
          <input
            type="password"
            required
            autoComplete="current-password"
            placeholder="Current password"
            value={pwCurrentPassword}
            onChange={(e) => setPwCurrentPassword(e.target.value)}
            style={{ maxWidth: 220 }}
          />
          <input
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            placeholder="New password (min 12 characters)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={{ maxWidth: 260 }}
          />
          <button type="submit" className="btn btn-secondary">
            Update Password
          </button>
        </form>
      </div>
    </section>
  );
}
