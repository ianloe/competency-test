import { useEffect, useState, useCallback } from 'react';

interface ReportRow {
  competencyId: string;
  tier: 'core' | 'vertical';
  roleName: string | null;
  competencyName: string;
  targetLevel: number;
  testLevel: number | null;
  testPercentage: number | null;
  isIndicative: boolean;
  selfRating: number | null;
  managerRating: number | null;
  isLevel4Validated: boolean;
  effectiveAssessedLevel: number | null;
  gap: number | null;
  divergenceFlag: boolean;
}

interface ReportData {
  nonPunitiveNotice: string;
  assignmentId: string;
  staffName: string;
  departmentFunction: string;
  primaryRoleName: string | null;
  secondaryRoleName: string | null;
  cycleName: string;
  frameworkVersionNumber: number;
  rows: ReportRow[];
  writtenScenarios: {
    competencyName: string;
    stem: string;
    writtenText: string;
    humanScore: number | null;
    humanComments: string;
    status: string;
  }[];
  strengths: ReportRow[];
  topPriorities: {
    competencyId: string;
    competencyName: string;
    tier: string;
    gap: number;
    targetLevel: number;
    assessedLevel: number;
    suggestedAction: string;
  }[];
}

function RadarChart({ rows }: { rows: ReportRow[] }) {
  if (rows.length < 3) return null;
  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 145;
  const n = rows.length;

  const pointAt = (idx: number, level: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (level / 4) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  };

  const targetPoly = rows
    .map((r, i) => {
      const p = pointAt(i, r.targetLevel);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const assessedPoly = rows
    .map((r, i) => {
      const p = pointAt(i, r.effectiveAssessedLevel ?? 0);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const hasManagerRatings = rows.some((r) => r.managerRating !== null);
  const managerPoly = rows
    .map((r, i) => {
      const p = pointAt(i, r.managerRating ?? 0);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="Radar chart comparing assessed proficiency levels against target levels"
        style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '0 auto' }}
      >
        {[1, 2, 3, 4].map((lvl) => {
          const pts = rows
            .map((_, i) => {
              const p = pointAt(i, lvl);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          const topPt = pointAt(0, lvl);
          return (
            <g key={lvl}>
              <polygon
                points={pts}
                fill="none"
                stroke="#d0d7de"
                strokeWidth={1}
              />
              <text
                x={topPt.x + 6}
                y={topPt.y + 2}
                fontSize="9"
                fill="#57606a"
              >
                L{lvl}
              </text>
            </g>
          );
        })}

        {rows.map((r, i) => {
          const outer = pointAt(i, 4);
          const lbl = pointAt(i, 4.7);
          const shortName = r.competencyName.length > 22 ? r.competencyName.slice(0, 20) + '...' : r.competencyName;
          return (
            <g key={r.competencyId}>
              <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#d0d7de" strokeWidth={1} />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10"
                fill="#1f2328"
              >
                {shortName}
              </text>
            </g>
          );
        })}

        {/* Target polygon: dashed line + square markers */}
        <polygon
          points={targetPoly}
          fill="rgba(115, 92, 15, 0.08)"
          stroke="#735c0f"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        {rows.map((r, i) => {
          const p = pointAt(i, r.targetLevel);
          return (
            <rect
              key={`t-${r.competencyId}`}
              x={p.x - 4}
              y={p.y - 4}
              width={8}
              height={8}
              fill="#735c0f"
            />
          );
        })}

        {/* Assessed polygon: solid line + circle markers */}
        <polygon
          points={assessedPoly}
          fill="rgba(15, 76, 129, 0.16)"
          stroke="#0f4c81"
          strokeWidth={2.5}
        />
        {rows.map((r, i) => {
          const p = pointAt(i, r.effectiveAssessedLevel ?? 0);
          return (
            <circle
              key={`a-${r.competencyId}`}
              cx={p.x}
              cy={p.y}
              r={4.5}
              fill="#0f4c81"
            />
          );
        })}

        {/* Manager Rating polygon: green dotted line + diamond markers */}
        {hasManagerRatings && (
          <>
            <polygon
              points={managerPoly}
              fill="rgba(26, 127, 55, 0.08)"
              stroke="#1a7f37"
              strokeWidth={2}
              strokeDasharray="3 3"
            />
            {rows.map((r, i) => {
              const p = pointAt(i, r.managerRating ?? 0);
              return (
                <polygon
                  key={`m-${r.competencyId}`}
                  points={`${p.x},${p.y - 5} ${p.x + 5},${p.y} ${p.x},${p.y + 5} ${p.x - 5},${p.y}`}
                  fill="#1a7f37"
                />
              );
            })}
          </>
        )}
      </svg>
      <div className="inline-controls" style={{ justifyContent: 'center', marginTop: 8, fontSize: '0.85rem' }}>
        <span className="badge" style={{ borderColor: '#0f4c81', color: '#0f4c81' }}>
          ● Effective Assessed (L0-L4)
        </span>
        {hasManagerRatings && (
          <span className="badge" style={{ borderColor: '#1a7f37', color: '#1a7f37' }}>
            ◆ Manager Rating (L0-L4)
          </span>
        )}
        <span className="badge" style={{ borderColor: '#735c0f', color: '#735c0f' }}>
          ■ Target Level (Dashed)
        </span>
      </div>
      <div style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: 6 }}>
        <span style={{ marginRight: 16 }}>
          <strong>Solid line + circles:</strong> Assessed Level
        </span>
        <span>
          <strong>Dashed line + squares:</strong> Target Level
        </span>
      </div>
    </div>
  );
}

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  assignmentId?: string | null;
}

export default function IndividualReportTab({ apiFetch, assignmentId }: Props) {
  const [report, setReport] = useState<ReportData | null>(null);
  const [aiDraft, setAiDraft] = useState<string>('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const url = assignmentId
        ? `/api/reports/individual/${assignmentId}`
        : '/api/reports/my-latest';
      const data = await apiFetch(url);
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load individual report.');
    }
  }, [apiFetch, assignmentId]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
        {error}
      </div>
    );
  }

  if (!report) {
    return <div className="card">Loading individual report...</div>;
  }

  return (
    <section aria-label="Individual competency report">
      <div className="card" style={{ background: 'var(--accent-bg)', borderColor: '#b6d4f0' }}>
        <strong>Development Use Notice:</strong> {report.nonPunitiveNotice}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: '0 0 4px 0' }}>Individual Competency Report: {report.staffName}</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              {report.cycleName} | {report.departmentFunction} | Primary: {report.primaryRoleName || 'None'}
              {report.secondaryRoleName ? ` | Secondary: ${report.secondaryRoleName}` : ''} | Framework v
              {report.frameworkVersionNumber}
            </p>
          </div>
          <div className="inline-controls">
            <span className="badge">Indicative (5 Qs / competency)</span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                const res = await fetch('/api/pdpa/my-data', {
                  credentials: 'include'
                });
                if (!res.ok) return;
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'pdpa-my-data.json';
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              PDPA Export My Data
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                const res = await apiFetch(`/api/exports/individual/${report.assignmentId}`, {
                  method: 'POST',
                  body: JSON.stringify({ format: 'pdf' })
                });
                const dl = await fetch(res.downloadUrl, { credentials: 'include' });
                if (!dl.ok) return;
                const blob = await dl.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = res.filename;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Export A4 PDF
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                const res = await fetch('/api/pdpa/my-data', {
                  credentials: 'include'
                });
                if (!res.ok) return;
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'pdpa-my-data.json';
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              PDPA Export My Data
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                const res = await apiFetch(`/api/exports/individual/${report.assignmentId}`, {
                  method: 'POST',
                  body: JSON.stringify({ format: 'csv' })
                });
                const dl = await fetch(res.downloadUrl, { credentials: 'include' });
                if (!dl.ok) return;
                const blob = await dl.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = res.filename;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Assessed vs Target Profile</h3>
        <RadarChart rows={report.rows} />
      </div>

      <div className="card">
        <h3>Three-Signal Gap Table</h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Knowledge test, self-rating and manager rating are shown separately. Results from 5 questions per competency are labelled <strong>indicative</strong>. Flags mark where any two signals differ by 2 or more levels.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Tier</th>
                <th>Competency</th>
                <th>Target</th>
                <th>Test (Indicative)</th>
                <th>Self</th>
                <th>Manager</th>
                <th>Gap</th>
                <th>Flags</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((r) => (
                <tr key={r.competencyId}>
                  <td>{r.tier === 'core' ? 'Core' : r.roleName || 'Vertical'}</td>
                  <td>{r.competencyName}</td>
                  <td>L{r.targetLevel}</td>
                  <td>
                    {r.testLevel !== null ? `L${r.testLevel} (${r.testPercentage?.toFixed(0)}%)` : 'Not taken'}
                  </td>
                  <td>{r.selfRating !== null ? `L${r.selfRating}` : 'Pending'}</td>
                  <td>{r.managerRating !== null ? `L${r.managerRating}` : 'Pending'}</td>
                  <td>
                    {r.gap !== null ? (
                      <strong style={{ color: r.gap > 0 ? 'var(--danger)' : 'var(--approved-text)' }}>
                        {r.gap > 0 ? `+${r.gap} gap` : r.gap === 0 ? 'On target' : `${r.gap} (above)`}
                      </strong>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td>
                    {r.divergenceFlag && <span className="badge badge-draft">Divergence &gt;= 2</span>}
                    {r.isLevel4Validated && <span className="badge badge-approved">L4 Validated</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Strengths</h3>
          {report.strengths.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Complete assessments to view strengths.</p>
          ) : (
            <ul>
              {report.strengths.map((s) => (
                <li key={s.competencyId} style={{ marginBottom: 6 }}>
                  <strong>{s.competencyName}</strong> (Assessed L{s.effectiveAssessedLevel} vs Target L{s.targetLevel})
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h3>Top 3 Development Priorities</h3>
          {report.topPriorities.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No positive competency gaps identified.</p>
          ) : (
            <>
              <ol>
                {report.topPriorities.map((p) => (
                  <li key={p.competencyId} style={{ marginBottom: 8 }}>
                    <strong>{p.competencyName}</strong> (Gap: {p.gap} level{p.gap > 1 ? 's' : ''})
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{p.suggestedAction}</div>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={async () => {
                  const res = await apiFetch(`/api/ai/draft-recommendations/${report.assignmentId}`, {
                    method: 'POST',
                    body: JSON.stringify({})
                  });
                  setAiDraft(res.available ? res.draft : `${res.reason}\n\n${res.fallbackDraft}`);
                }}
              >
                Draft Development Summary (AI / Fallback)
              </button>
              {aiDraft && (
                <div className="indicator-box" style={{ marginTop: 10, whiteSpace: 'pre-wrap' }}>
                  {aiDraft}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {report.writtenScenarios.length > 0 && (
        <div className="card">
          <h3>Written Work Scenarios (Reported Separately)</h3>
          {report.writtenScenarios.map((w, i) => (
            <div key={i} className="indicator-box" style={{ marginBottom: 10 }}>
              <div className="indicator-level">
                {w.competencyName} ({w.status})
              </div>
              <p style={{ margin: '4px 0' }}>
                <strong>Score:</strong> {w.humanScore !== null ? `${w.humanScore} / 10` : 'Awaiting reviewer'}
              </p>
              {w.humanComments && (
                <p style={{ margin: '4px 0' }}>
                  <strong>Reviewer comments:</strong> {w.humanComments}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
