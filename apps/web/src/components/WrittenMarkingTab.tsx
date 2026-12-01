import { useEffect, useState, useCallback } from 'react';

interface WrittenItem {
  evalId: string;
  responseId: string;
  writtenText: string;
  stem: string;
  rubric: { criterion: string; maxPoints: number; description: string }[];
  competencyName: string;
  roleName: string | null;
  aiProposedScore: number | null;
  aiProposedRationale: string | null;
  humanScore: number | null;
  humanComments: string | null;
  status: string;
}

interface Level4Item {
  id: string;
  assignmentId: string;
  competencyId: string;
  competencyName: string;
  roleName: string | null;
  staffName: string;
  staffEmail: string;
  evidenceSummary: string;
  managerApproved: boolean;
  reviewerApproved: boolean;
  signedByMeAsManager: boolean;
  status: string;
  decisionNotes: string;
}

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

export default function WrittenMarkingTab({ apiFetch }: Props) {
  const [items, setItems] = useState<WrittenItem[]>([]);
  const [l4Items, setL4Items] = useState<Level4Item[]>([]);
  const [l4Notes, setL4Notes] = useState<Record<string, string>>({});
  const [scores, setScores] = useState<Record<string, { score: number; comments: string }>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const [data, l4Data] = await Promise.all([
        apiFetch('/api/evaluations/written'),
        apiFetch('/api/evaluations/level4')
      ]);
      setItems(data.items || []);
      setL4Items(l4Data.items || []);
      const init: Record<string, { score: number; comments: string }> = {};
      for (const it of data.items || []) {
        init[it.responseId] = {
          score: it.humanScore ?? it.aiProposedScore ?? 0,
          comments: it.humanComments ?? ''
        };
      }
      setScores(init);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load evaluations.');
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (responseId: string) => {
    try {
      setMsg('');
      setErr('');
      const s = scores[responseId] || { score: 0, comments: '' };
      await apiFetch(`/api/evaluations/written/${responseId}/score`, {
        method: 'POST',
        body: JSON.stringify({ humanScore: s.score, humanComments: s.comments })
      });
      setMsg('Written response score saved.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to save score.');
    }
  };

  const handleL4Decision = async (l4Id: string, decision: 'approved' | 'rejected') => {
    try {
      setMsg('');
      setErr('');
      const res = await apiFetch(`/api/evaluations/level4/${l4Id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ decision, notes: l4Notes[l4Id] || '' })
      });
      setMsg(
        res.status === 'approved'
          ? 'Level 4 validation fully approved.'
          : res.status === 'rejected'
            ? 'Level 4 validation rejected.'
            : 'SME/Admin sign-off recorded. Awaiting Direct Manager sign-off.'
      );
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to record Level 4 decision.');
    }
  };

  return (
    <section aria-label="Written scenario marking">
      <div className="card">
        <h2 style={{ margin: '0 0 4px 0' }}>Written Scenario Marking Queue</h2>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Score candidate written responses against the published rubric.
        </p>
      </div>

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

      {items.length === 0 ? (
        <div className="card">No written responses awaiting marking.</div>
      ) : (
        items.map((it) => {
          const cur = scores[it.responseId] || { score: 0, comments: '' };
          return (
            <div key={it.responseId} className="card">
              <div className="card-header">
                <div>
                  <span className="badge">{it.roleName || 'Vertical'}</span>{' '}
                  <span className="badge">{it.competencyName}</span>
                </div>
                <span className={`badge ${it.status === 'confirmed' || it.status === 'overridden' ? 'badge-approved' : 'badge-draft'}`}>
                  {it.status}
                </span>
              </div>

              <p style={{ fontWeight: 500, marginTop: 10 }}>{it.stem}</p>

              <div className="indicator-box" style={{ marginBottom: 10 }}>
                <div className="indicator-level">Candidate Response</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{it.writtenText || '(No response entered)'}</div>
              </div>

              {it.rubric.length > 0 && (
                <div className="indicator-box" style={{ marginBottom: 10 }}>
                  <div className="indicator-level">Published Rubric</div>
                  {it.rubric.map((r, i) => (
                    <div key={i}>
                      <strong>{r.criterion} ({r.maxPoints} pts):</strong> {r.description}
                    </div>
                  ))}
                </div>
              )}

              {it.aiProposedScore !== null && (
                <div className="indicator-box" style={{ marginBottom: 10, background: 'var(--accent-bg)' }}>
                  <strong>AI Proposed Score: {it.aiProposedScore} / 10</strong>
                  {it.aiProposedRationale ? ` - ${it.aiProposedRationale}` : ''}
                </div>
              )}

              <div className="grid-2">
                <div>
                  <label htmlFor={`ws-score-${it.responseId}`}>Confirmed Human Score (0 to 10)</label>
                  <input
                    id={`ws-score-${it.responseId}`}
                    type="number"
                    min={0}
                    max={10}
                    step={0.5}
                    value={cur.score}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [it.responseId]: { ...cur, score: Number(e.target.value) }
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor={`ws-comm-${it.responseId}`}>Reviewer Comments</label>
                  <input
                    id={`ws-comm-${it.responseId}`}
                    type="text"
                    value={cur.comments}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [it.responseId]: { ...cur, comments: e.target.value }
                      }))
                    }
                  />
                </div>
              </div>
              <div className="inline-controls" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={async () => {
                    setMsg('');
                    setErr('');
                    const res = await apiFetch(`/api/ai/propose-written-score/${it.responseId}`, {
                      method: 'POST',
                      body: JSON.stringify({})
                    });
                    if (!res.available) {
                      setMsg(`AI unavailable: ${res.reason}`);
                    } else {
                      setMsg('AI proposed score recorded. Please review and confirm or override.');
                      await load();
                    }
                  }}
                >
                  Propose AI Rubric Score
                </button>
                <button type="button" className="btn" onClick={() => handleConfirm(it.responseId)}>
                  Confirm Human Score
                </button>
              </div>
            </div>
          );
        })
      )}

      <div className="card" style={{ marginTop: 20 }}>
        <h2 style={{ margin: '0 0 4px 0' }}>Level 4 Expert Validations (SME / Admin Sign-Off)</h2>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Level 4 requires both Direct Manager approval and independent SME Reviewer / Admin approval.
        </p>
      </div>

      {l4Items.length === 0 ? (
        <div className="card">No Level 4 validation requests in open cycles.</div>
      ) : (
        l4Items.map((l4) => (
          <div key={l4.id} className="card">
            <div className="card-header">
              <div>
                <strong>{l4.staffName}</strong> ({l4.staffEmail}){' '}
                <span className="badge">{l4.roleName || 'Core'}</span>{' '}
                <span className="badge">{l4.competencyName}</span>
              </div>
              <div className="inline-controls">
                <span className={`badge ${l4.managerApproved ? 'badge-approved' : 'badge-draft'}`}>
                  Manager: {l4.managerApproved ? 'Signed' : 'Pending'}
                </span>
                <span className={`badge ${l4.reviewerApproved ? 'badge-approved' : 'badge-draft'}`}>
                  SME/Admin: {l4.reviewerApproved ? 'Signed' : 'Pending'}
                </span>
                <span className={`badge ${l4.status === 'approved' ? 'badge-approved' : l4.status === 'rejected' ? 'badge-critical' : 'badge-draft'}`}>
                  {l4.status}
                </span>
              </div>
            </div>
            <div className="indicator-box" style={{ margin: '10px 0' }}>
              <div className="indicator-level">Submitted Level 4 Evidence</div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{l4.evidenceSummary}</div>
            </div>
            {l4.status === 'pending' && !l4.reviewerApproved && !l4.signedByMeAsManager && (
              <div>
                <input
                  type="text"
                  placeholder="Optional reviewer decision notes..."
                  value={l4Notes[l4.id] ?? l4.decisionNotes}
                  onChange={(e) => setL4Notes((prev) => ({ ...prev, [l4.id]: e.target.value }))}
                  style={{ marginBottom: 8 }}
                />
                <div className="inline-controls">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleL4Decision(l4.id, 'approved')}
                  >
                    Approve L4 (SME / Admin)
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleL4Decision(l4.id, 'rejected')}
                  >
                    Reject L4
                  </button>
                </div>
              </div>
            )}
            {l4.status === 'pending' && l4.signedByMeAsManager && (
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                You already signed off as Direct Manager. An independent SME Reviewer or Admin must provide the second sign-off.
              </p>
            )}
          </div>
        ))
      )}
    </section>
  );
}
