import { useEffect, useState, useCallback } from 'react';

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  selectedEmail: string;
}

export default function OrgDashboardTab({ apiFetch, selectedEmail }: Props) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      setData(await apiFetch('/api/dashboards/org'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load organisation dashboard.');
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async (format: 'pdf' | 'csv') => {
    try {
      const res = await apiFetch('/api/exports/org', {
        method: 'POST',
        body: JSON.stringify({ format })
      });
      const dl = await fetch(res.downloadUrl, { headers: { 'x-dev-user-email': selectedEmail } });
      if (!dl.ok) return;
      const blob = await dl.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  if (error) return <div className="card" role="alert">{error}</div>;
  if (!data) return <div className="card">Loading organisation dashboard...</div>;

  return (
    <section aria-label="Organisation competency dashboard">
      <div className="card" style={{ background: 'var(--accent-bg)', borderColor: '#b6d4f0' }}>
        <strong>Development Use Notice:</strong> {data.nonPunitiveNotice}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: '0 0 4px 0' }}>Organisation Competency &amp; AI Readiness Dashboard</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Privacy protection: any group with fewer than {data.smallGroupThreshold} people is suppressed.
            </p>
          </div>
          <div className="inline-controls">
            <button type="button" className="btn btn-secondary" onClick={() => handleExport('pdf')}>
              Export A4 PDF
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => handleExport('csv')}>
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Gaps by Function</h3>
          <table>
            <thead>
              <tr>
                <th>Function</th>
                <th>Headcount</th>
                <th>Avg Assessed</th>
                <th>Avg Gap</th>
              </tr>
            </thead>
            <tbody>
              {data.byFunction.map((f: any) => (
                <tr key={f.functionName}>
                  <td>{f.functionName}</td>
                  <td>{f.headcount}</td>
                  <td>{f.suppressed ? 'Suppressed (<5)' : f.metrics?.avgAssessedLevel ?? 'N/A'}</td>
                  <td>{f.suppressed ? 'Suppressed (<5)' : f.metrics?.avgGap ?? 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Single Points of Dependency</h3>
          {data.singlePointsOfDependency.length === 0 ? (
            <p>No critical-role single points of dependency detected.</p>
          ) : (
            <ul>
              {data.singlePointsOfDependency.map((s: any) => (
                <li key={s.roleName} style={{ marginBottom: 6 }}>
                  <strong>{s.roleName}:</strong> {s.riskNote}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <h3>Gaps by Role</h3>
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Critical</th>
              <th>Headcount</th>
              <th>Avg Assessed</th>
              <th>Avg Target</th>
              <th>Avg Gap</th>
            </tr>
          </thead>
          <tbody>
            {data.byRole.map((r: any) => (
              <tr key={r.roleId}>
                <td>{r.roleName}</td>
                <td>{r.isCritical ? 'Yes' : 'No'}</td>
                <td>{r.headcount}</td>
                <td>{r.suppressed ? 'Suppressed (<5)' : r.metrics?.avgAssessedLevel ?? 'N/A'}</td>
                <td>{r.suppressed ? 'Suppressed (<5)' : r.metrics?.avgTargetLevel ?? 'N/A'}</td>
                <td>{r.suppressed ? 'Suppressed (<5)' : r.metrics?.avgGap ?? 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>AI Readiness Summary (Core Competencies)</h3>
        <table>
          <thead>
            <tr>
              <th>Core Competency</th>
              <th>Respondents</th>
              <th>Avg Level</th>
              <th>% Practitioner+ (&gt;= L2)</th>
            </tr>
          </thead>
          <tbody>
            {data.aiReadiness.map((a: any) => (
              <tr key={a.competencyId}>
                <td>{a.competencyName}</td>
                <td>{a.headcount}</td>
                <td>{a.suppressed ? 'Suppressed (<5)' : a.metrics?.avgAssessedLevel ?? 'N/A'}</td>
                <td>
                  {a.suppressed
                    ? 'Suppressed (<5)'
                    : a.metrics?.pctPractitionerOrAbove !== null
                    ? `${a.metrics.pctPractitionerOrAbove}%`
                    : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Trend Across Assessment Cycles</h3>
        <table>
          <thead>
            <tr>
              <th>Cycle</th>
              <th>Participants</th>
              <th>Avg Assessed Level</th>
            </tr>
          </thead>
          <tbody>
            {data.cycleTrends.map((t: any) => (
              <tr key={t.cycleId}>
                <td>{t.cycleName}</td>
                <td>{t.headcount}</td>
                <td>{t.suppressed ? 'Suppressed (<5)' : t.metrics?.avgAssessedLevel ?? 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
