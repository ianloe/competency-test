import { useEffect, useState, useCallback } from 'react';
import TestRunner from './TestRunner';

interface SessionSummary {
  id: string;
  tier: 'core' | 'vertical';
  roleId: string | null;
  status: string;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
}

interface AssignmentSummary {
  assignmentId: string;
  cycleId: string;
  cycleName: string;
  startsAt: string;
  endsAt: string;
  primaryRoleId: string | null;
  primaryRoleName: string | null;
  secondaryRoleId: string | null;
  secondaryRoleName: string | null;
  status: string;
  sessions: SessionSummary[];
}

interface HubData {
  nonPunitiveNotice: string;
  hasConsented: boolean;
  assignments: AssignmentSummary[];
}

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

export default function AssessmentHubTab({ apiFetch }: Props) {
  const [hub, setHub] = useState<HubData | null>(null);
  const [activeSessionData, setActiveSessionData] = useState<any>(null);
  const [error, setError] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  const loadHub = useCallback(async () => {
    try {
      setError('');
      const data = await apiFetch('/api/assessments/hub');
      setHub(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assessment hub.');
    }
  }, [apiFetch]);

  useEffect(() => {
    loadHub();
  }, [loadHub]);

  const handleConsent = async () => {
    try {
      setError('');
      await apiFetch('/api/assessments/consent', { method: 'POST', body: JSON.stringify({}) });
      await loadHub();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record consent.');
    }
  };

  const handleStartOrResume = async (
    assignmentId: string,
    tier: 'core' | 'vertical',
    roleId: string | null
  ) => {
    try {
      setError('');
      const data = await apiFetch('/api/assessments/sessions/start', {
        method: 'POST',
        body: JSON.stringify({ assignmentId, tier, roleId })
      });
      setActiveSessionData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start assessment.');
    }
  };

  if (activeSessionData) {
    return (
      <TestRunner
        apiFetch={apiFetch}
        initialData={activeSessionData}
        onExit={() => {
          setActiveSessionData(null);
          loadHub();
        }}
      />
    );
  }

  return (
    <section aria-label="My Assessments">
      {error && (
        <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
          {error}
        </div>
      )}

      {hub && !hub.hasConsented && (
        <div className="card" style={{ borderColor: 'var(--primary)' }}>
          <h2>Before You Start: Purpose &amp; PDPA Consent</h2>
          <p>{hub.nonPunitiveNotice}</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Under the Singapore Personal Data Protection Act (PDPA), your responses are collected solely for capability development, learning plans and aggregated workforce planning. Individual test answers are never shared with managers, and aggregated reports suppress groups smaller than 5 people.
          </p>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '12px 0' }}>
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
            />
            I have read and understood the development-purpose notice and PDPA terms.
          </label>
          <button
            type="button"
            className="btn"
            disabled={!consentChecked}
            onClick={handleConsent}
          >
            Acknowledge and Continue
          </button>
        </div>
      )}

      {hub && hub.assignments.length === 0 && (
        <div className="card">
          <p>You have no open assessment cycles assigned at the moment.</p>
        </div>
      )}

      {hub?.assignments.map((a) => {
        const coreSess = a.sessions.find((s) => s.tier === 'core' && s.status !== 'voided');
        const primarySess = a.primaryRoleId
          ? a.sessions.find((s) => s.tier === 'vertical' && s.roleId === a.primaryRoleId && s.status !== 'voided')
          : undefined;
        const secondarySess = a.secondaryRoleId
          ? a.sessions.find((s) => s.tier === 'vertical' && s.roleId === a.secondaryRoleId && s.status !== 'voided')
          : undefined;

        const renderSection = (
          title: string,
          subtitle: string,
          tier: 'core' | 'vertical',
          roleId: string | null,
          sess?: SessionSummary
        ) => (
          <div className="card" style={{ marginTop: 12 }}>
            <div className="card-header">
              <div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1rem' }}>{title}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>{subtitle}</p>
              </div>
              <div className="inline-controls">
                <span className={`badge ${sess?.status === 'submitted' ? 'badge-approved' : 'badge-draft'}`}>
                  {sess?.status ? sess.status.replace('_', ' ') : 'not started'}
                </span>
                {hub.hasConsented && sess?.status !== 'submitted' && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleStartOrResume(a.assignmentId, tier, roleId)}
                  >
                    {sess?.status === 'in_progress' ? 'Resume Test' : 'Start Test'}
                  </button>
                )}
              </div>
            </div>
          </div>
        );

        return (
          <div key={a.assignmentId} className="card">
            <h2 style={{ marginTop: 0 }}>{a.cycleName}</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
              Primary Role: <strong>{a.primaryRoleName || 'None'}</strong>
              {a.secondaryRoleName ? ` | Secondary Role: ${a.secondaryRoleName}` : ''}
            </p>

            {renderSection(
              'Core D&T Knowledge Assessment',
              '40 scenario-based questions across 8 Core competencies (45 minutes).',
              'core',
              null,
              coreSess
            )}

            {a.primaryRoleId &&
              renderSection(
                `Primary Role: ${a.primaryRoleName}`,
                '30 objective questions plus 2 written work scenarios (60 minutes).',
                'vertical',
                a.primaryRoleId,
                primarySess
              )}

            {a.secondaryRoleId &&
              renderSection(
                `Secondary Role: ${a.secondaryRoleName}`,
                '30 objective questions plus 2 written work scenarios (60 minutes).',
                'vertical',
                a.secondaryRoleId,
                secondarySess
              )}
          </div>
        );
      })}
    </section>
  );
}
