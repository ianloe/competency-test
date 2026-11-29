import { useEffect, useState, useCallback } from 'react';

interface CompetencyItem {
  id: string;
  tier: 'core' | 'vertical';
  roleName: string | null;
  name: string;
  description: string;
  indicators: { level: number; indicatorText: string }[];
}

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

export default function SelfRatingTab({ apiFetch }: Props) {
  const [assignmentId, setAssignmentId] = useState<string | null>(null);
  const [competencies, setCompetencies] = useState<CompetencyItem[]>([]);
  const [values, setValues] = useState<Record<string, { rating: number; note: string; l4: string }>>({});
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const data = await apiFetch('/api/ratings/self');
      setAssignmentId(data.assignmentId);
      setCompetencies(data.competencies || []);
      const init: Record<string, { rating: number; note: string; l4: string }> = {};
      for (const c of data.competencies || []) {
        const existing = (data.ratings || []).find((r: any) => r.competencyId === c.id);
        const l4 = (data.level4Requests || []).find((l: any) => l.competencyId === c.id);
        init[c.id] = {
          rating: existing ? existing.rating : 0,
          note: existing ? existing.evidenceNote : '',
          l4: l4 ? l4.evidenceSummary : ''
        };
      }
      setValues(init);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load self-ratings.');
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentId) return;
    try {
      setStatusMsg('');
      setError('');
      const entries = competencies.map((c) => ({
        competencyId: c.id,
        rating: values[c.id]?.rating ?? 0,
        note: values[c.id]?.note ?? '',
        level4Evidence: values[c.id]?.rating === 4 ? values[c.id]?.l4 : undefined
      }));
      await apiFetch('/api/ratings/self', {
        method: 'PUT',
        body: JSON.stringify({ assignmentId, entries })
      });
      setStatusMsg('Self-ratings and evidence notes saved.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save self-ratings.');
    }
  };

  if (!assignmentId) {
    return (
      <div className="card">
        <p>No active assessment assignment found for self-rating.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSaveAll} aria-label="Self-rating form">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: '0 0 4px 0' }}>Self-Rating (0 to 4)</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Rate your current proficiency against the observable indicators and provide a brief evidence note. Your manager will not see your self-rating until they submit their own.
            </p>
          </div>
          <button type="submit" className="btn">
            Save Self-Ratings
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="card" role="status" style={{ borderColor: '#4ac26b', background: '#dafbe1' }}>
          {statusMsg}
        </div>
      )}
      {error && (
        <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
          {error}
        </div>
      )}

      {competencies.map((c) => {
        const cur = values[c.id] || { rating: 0, note: '', l4: '' };
        return (
          <div key={c.id} className="card">
            <div className="card-header">
              <div>
                <span className="badge">{c.tier === 'core' ? 'Core' : c.roleName}</span>
                <h3 style={{ margin: '6px 0 4px 0', fontSize: '1.05rem' }}>{c.name}</h3>
              </div>
              <div style={{ minWidth: 200 }}>
                <label htmlFor={`self-rate-${c.id}`}>Your Rating</label>
                <select
                  id={`self-rate-${c.id}`}
                  value={cur.rating}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [c.id]: { ...cur, rating: Number(e.target.value) }
                    }))
                  }
                >
                  <option value={0}>0 - Not yet demonstrated</option>
                  <option value={1}>1 - Foundation</option>
                  <option value={2}>2 - Practitioner</option>
                  <option value={3}>3 - Advanced</option>
                  <option value={4}>4 - Expert (requires validation)</option>
                </select>
              </div>
            </div>

            <div className="grid-2" style={{ margin: '10px 0' }}>
              {c.indicators.map((ind) => (
                <div key={ind.level} className="indicator-box" style={{ fontSize: '0.84rem' }}>
                  <strong>Level {ind.level}:</strong> {ind.indicatorText}
                </div>
              ))}
            </div>

            <label htmlFor={`self-note-${c.id}`}>Evidence Note</label>
            <textarea
              id={`self-note-${c.id}`}
              rows={2}
              value={cur.note}
              placeholder="Briefly describe recent work demonstrating this level..."
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [c.id]: { ...cur, note: e.target.value }
                }))
              }
            />

            {cur.rating === 4 && (
              <div style={{ marginTop: 10 }}>
                <label htmlFor={`self-l4-${c.id}`}>Level 4 (Expert) Work Evidence for Manager &amp; Reviewer Validation</label>
                <textarea
                  id={`self-l4-${c.id}`}
                  rows={2}
                  value={cur.l4}
                  placeholder="Describe organisation-wide standards, architectures or mentoring impact..."
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [c.id]: { ...cur, l4: e.target.value }
                    }))
                  }
                />
              </div>
            )}
          </div>
        );
      })}

      <div className="card" style={{ textAlign: 'right' }}>
        <button type="submit" className="btn">
          Save Self-Ratings
        </button>
      </div>
    </form>
  );
}
