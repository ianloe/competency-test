import { useState } from 'react';

interface Props {
  displayName: string;
  email: string;
  onSuccess: () => void;
  onLogout: () => void;
}

export default function ForcePasswordChangeScreen({ displayName, email, onSuccess, onLogout }: Props) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 12) {
      setError('New password must be at least 12 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update password.');
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password.');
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
          <h1 className="app-title" style={{ marginBottom: 4 }}>
            Change Password Required
          </h1>
          <p className="app-subtitle" style={{ marginBottom: 18 }}>
            Signed in as <strong>{displayName}</strong> ({email}). Please set a new password before continuing.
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

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 12 }}>
              <label htmlFor="force-current-password">Current (Temporary) Password</label>
              <input
                id="force-current-password"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label htmlFor="force-new-password">New Password (minimum 12 characters)</label>
              <input
                id="force-new-password"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="force-confirm-password">Confirm New Password</label>
              <input
                id="force-confirm-password"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <div className="inline-controls">
              <button type="submit" className="btn" disabled={loading} style={{ flex: 1 }}>
                {loading ? 'Updating...' : 'Update Password'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={onLogout} disabled={loading}>
                Sign Out
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
