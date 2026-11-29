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

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

export default function WrittenMarkingTab({ apiFetch }: Props) {
  const [items, setItems] = useState<WrittenItem[]>([]);
  const [scores, setScores] = useState<Record<string, { score: number; comments: string }>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await apiFetch('/api/evaluations/written');
      setItems(data.items || []);
      const init: Record<string, { score: number; comments: string }> = {};
      for (const it of data.items || []) {
        init[it.responseId] = {
          score: it.humanScore ?? it.aiProposedScore ?? 0,
          comments: it.humanComments ?? ''
        };
      }
      setScores(init);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load written responses.');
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
    </section>
  );
}
