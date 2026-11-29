import { useEffect, useState, useCallback } from 'react';

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

function heatCellStyle(gap: number | null) {
  if (gap === null) return { background: '#f0f3f7', symbol: '-' };
  if (gap <= 0) return { background: '#dafbe1', symbol: 'OK' };
  if (gap <= 1) return { background: '#fff8c5', symbol: '!' };
  return { background: '#ffebe9', symbol: '!!' };
}

export default function TeamDashboardTab({ apiFetch }: Props) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      setData(await apiFetch('/api/dashboards/team'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load team dashboard.');
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <div className="card" role="alert">{error}</div>;
  if (!data) return <div className="card">Loading team dashboard...</div>;

  return (
    <section aria-label="Team competency dashboard">
      <div className="card" style={{ background: 'var(--accent-bg)', borderColor: '#b6d4f0' }}>
        <strong>Development Use Notice:</strong> {data.nonPunitiveNotice}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: '0 0 4px 0' }}>Team Competency Dashboard</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Team size in scope: <strong>{data.teamSize}</strong>
            </p>
          </div>
          {data.suppressed && (
            <span className="badge badge-draft">
              Aggregates suppressed (n &lt; {data.smallGroupThreshold})
            </span>
          )}
        </div>
        {data.suppressed && (
          <p style={{ marginTop: 10, color: 'var(--draft-text)' }}>
            Privacy rule: Aggregated team metrics are hidden because fewer than {data.smallGroupThreshold} people are in this group. Use Manager Ratings to review individual direct reports.
          </p>
        )}
      </div>

      <div className="card">
        <h3>Critical Role Coverage</h3>
        <table>
          <thead>
            <tr>
              <th>Critical Role</th>
              <th>Staff Covered</th>
            </tr>
          </thead>
          <tbody>
            {data.criticalRoleCoverage.map((cr: any) => (
              <tr key={cr.roleId}>
                <td>{cr.roleName}</td>
                <td>{cr.suppressed ? 'Suppressed (n < 5)' : cr.coveredCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Competency Heatmap &amp; Gap Summary</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Status markers: <strong>[OK]</strong> On/above target | <strong>[!]</strong> Moderate gap (&lt;= 1) | <strong>[!!]</strong> High gap (&gt; 1)
        </p>
        <table>
          <thead>
            <tr>
              <th>Tier</th>
              <th>Competency</th>
              <th>Avg Assessed</th>
              <th>Avg Target</th>
              <th>Avg Gap</th>
            </tr>
          </thead>
          <tbody>
            {data.heatmap.map((h: any) => {
              const gap = h.suppressed ? null : h.metrics?.avgGap ?? null;
              const style = heatCellStyle(gap);
              return (
                <tr key={h.competencyId}>
                  <td>{h.tier}</td>
                  <td>{h.competencyName}</td>
                  <td>{h.suppressed ? 'Suppressed (<5)' : h.metrics?.avgAssessedLevel ?? 'N/A'}</td>
                  <td>{h.suppressed ? 'Suppressed (<5)' : h.metrics?.avgTargetLevel ?? 'N/A'}</td>
                  <td style={{ background: style.background }}>
                    {h.suppressed ? (
                      'Suppressed (<5)'
                    ) : (
                      <strong>
                        [{style.symbol}] {gap !== null ? gap : 'N/A'}
                      </strong>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
