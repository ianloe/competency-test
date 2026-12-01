import { useEffect, useState, useCallback } from 'react';

interface ReportSummary {
  assignmentId: string;
  displayName: string;
  departmentFunction: string;
  primaryRoleName: string | null;
  secondaryRoleName: string | null;
  managerSubmitted: boolean;
  selfSubmitted: boolean;
}

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  onOpenReport: (assignmentId: string) => void;
}

export default function ManagerRatingTab({ apiFetch, onOpenReport }: Props) {
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [values, setValues] = useState<Record<string, { rating: number; comment: string }>>({});
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      const data = await apiFetch('/api/ratings/manager/reports');
      setReports(data.reports || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load direct reports.');
    }
  }, [apiFetch]);

  const loadDetail = useCallback(
    async (assignmentId: string) => {
      try {
        setError('');
        setStatusMsg('');
        const data = await apiFetch(`/api/ratings/manager/${assignmentId}`);
        setDetail(data);
        const init: Record<string, { rating: number; comment: string }> = {};
        for (const c of data.competencies || []) {
          const existing = (data.managerRatings || []).find((m: any) => m.competencyId === c.id);
          init[c.id] = {
            rating: existing ? existing.rating : 0,
            comment: existing ? existing.comments : ''
          };
        }
        setValues(init);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load rating form.');
      }
    },
    [apiFetch]
  );

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !detail) return;
    setSubmitting(true);
    try {
      setError('');
      setStatusMsg('');
      const entries = detail.competencies.map((c: any) => ({
        competencyId: c.id,
        rating: values[c.id]?.rating ?? 0,
        note: values[c.id]?.comment ?? ''
      }));
      await apiFetch(`/api/ratings/manager/${selectedId}`, {
        method: 'PUT',
        body: JSON.stringify({ entries })
      });
      setStatusMsg('Manager ratings submitted. Staff self-ratings are now visible for comparison.');
      await loadDetail(selectedId);
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit manager ratings.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-label="Manager ratings">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Direct Reports</h2>
        {reports.length === 0 ? (
          <p>No direct reports assigned in open cycles.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Roles</th>
                <th>Self-Rating</th>
                <th>Manager Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.assignmentId}>
                  <td><strong>{r.displayName}</strong></td>
                  <td>
                    {r.primaryRoleName || 'Core'}
                    {r.secondaryRoleName ? ` + ${r.secondaryRoleName}` : ''}
                  </td>
                  <td>
                    <span className={`badge ${r.selfSubmitted ? 'badge-approved' : 'badge-draft'}`}>
                      {r.selfSubmitted ? 'Submitted' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${r.managerSubmitted ? 'badge-approved' : 'badge-draft'}`}>
                      {r.managerSubmitted ? 'Submitted' : 'Pending'}
                    </span>
                  </td>
                  <td className="inline-controls">
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setSelectedId(r.assignmentId)}
                    >
                      {r.managerSubmitted ? 'View / Edit Rating' : 'Rate Staff Member'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => onOpenReport(r.assignmentId)}
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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

      {detail && selectedId && (
        <form onSubmit={handleSubmit}>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 style={{ margin: '0 0 4px 0' }}>Manager Rating: {detail.staffName}</h2>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  {detail.managerSubmitted
                    ? 'Submitted. Self-ratings are now shown alongside your ratings.'
                    : 'Self-ratings are hidden until you submit your manager rating.'}
                </p>
              </div>
              <button type="submit" className="btn" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Manager Ratings'}
              </button>
            </div>
            {statusMsg && (
              <div
                role="status"
                style={{
                  marginTop: 12,
                  padding: '10px 12px',
                  borderRadius: 6,
                  border: '1px solid #4ac26b',
                  background: '#dafbe1',
                  color: '#116329',
                  fontWeight: 500
                }}
              >
                {statusMsg}
              </div>
            )}
            {error && (
              <div
                role="alert"
                style={{
                  marginTop: 12,
                  padding: '10px 12px',
                  borderRadius: 6,
                  border: '1px solid #ff8182',
                  background: '#ffebe9',
                  color: '#82071e'
                }}
              >
                {error}
              </div>
            )}
          </div>

          {detail.competencies.map((c: any) => {
            const cur = values[c.id] || { rating: 0, comment: '' };
            const selfEntry = (detail.selfRatings || []).find((s: any) => s.competencyId === c.id);
            return (
              <div key={c.id} className="card">
                <div className="card-header">
                  <div>
                    <span className="badge">{c.tier === 'core' ? 'Core' : c.roleName}</span>
                    <h3 style={{ margin: '6px 0 4px 0', fontSize: '1.05rem' }}>{c.name}</h3>
                  </div>
                  <div style={{ minWidth: 200 }}>
                    <label htmlFor={`mgr-rate-${c.id}`}>Manager Rating</label>
                    <select
                      id={`mgr-rate-${c.id}`}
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
                      <option value={4}>4 - Expert</option>
                    </select>
                  </div>
                </div>

                {detail.managerSubmitted && selfEntry && (
                  <div className="indicator-box" style={{ margin: '8px 0' }}>
                    <strong>Staff Self-Rating: Level {selfEntry.rating}</strong>
                    {selfEntry.evidenceNote ? ` - ${selfEntry.evidenceNote}` : ''}
                  </div>
                )}

                <label htmlFor={`mgr-note-${c.id}`}>Manager Comments</label>
                <textarea
                  id={`mgr-note-${c.id}`}
                  rows={2}
                  value={cur.comment}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [c.id]: { ...cur, comment: e.target.value }
                    }))
                  }
                />
              </div>
            );
          })}

          <div className="card">
            <div className="card-header">
              <div>
                {statusMsg && (
                  <span role="status" style={{ color: '#116329', fontWeight: 600 }}>
                    {statusMsg}
                  </span>
                )}
                {error && (
                  <span role="alert" style={{ color: '#82071e', fontWeight: 600 }}>
                    {error}
                  </span>
                )}
              </div>
              <button type="submit" className="btn" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Manager Ratings'}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
