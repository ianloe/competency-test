import { useEffect, useState, useCallback } from 'react';
import type { RoleDto, CompetencyDto, QuestionDto, QuestionStatus } from '@competency/shared';

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  roles: RoleDto[];
  competencies: CompetencyDto[];
}

export default function QuestionBankTab({ apiFetch, roles, competencies }: Props) {
  const [questions, setQuestions] = useState<QuestionDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [tierFilter, setTierFilter] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [compFilter, setCompFilter] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStem, setEditStem] = useState('');
  const [editRationale, setEditRationale] = useState('');
  const [editSource, setEditSource] = useState('');
  const [editLevel, setEditLevel] = useState<1 | 2 | 3>(1);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (tierFilter) params.set('tier', tierFilter);
      if (roleFilter) params.set('roleId', roleFilter);
      if (compFilter) params.set('competencyId', compFilter);
      if (levelFilter) params.set('level', levelFilter);
      if (typeFilter) params.set('type', typeFilter);
      if (statusFilter) params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const data = await apiFetch(`/api/questions?${params.toString()}`);
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questions.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, tierFilter, roleFilter, compFilter, levelFilter, typeFilter, statusFilter, search]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleTransition = async (id: string, status: QuestionStatus) => {
    try {
      setNotice('');
      setError('');
      await apiFetch(`/api/questions/${id}/transition`, {
        method: 'POST',
        body: JSON.stringify({ status })
      });
      setNotice(`Question status updated to ${status}.`);
      await loadQuestions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const startEdit = (q: QuestionDto) => {
    setEditingId(q.id);
    setEditStem(q.stem);
    setEditRationale(q.rationale);
    setEditSource(q.sourceReference);
    setEditLevel(q.level);
  };

  const saveEdit = async (id: string) => {
    try {
      setNotice('');
      setError('');
      await apiFetch(`/api/questions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          stem: editStem,
          rationale: editRationale,
          sourceReference: editSource,
          level: editLevel
        })
      });
      setEditingId(null);
      setNotice('Question updated (version incremented).');
      await loadQuestions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save question.');
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    const res = await fetch(`/api/questions/export?format=${format}`, {
      credentials: 'include'
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `question-bank.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError('');
      setNotice('');
      const text = await file.text();
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      const payload = isCsv
        ? { format: 'csv', csvText: text }
        : { format: 'json', data: JSON.parse(text).questions || JSON.parse(text) };

      const res = await apiFetch('/api/questions/import', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setNotice(`Imported ${res.importedCount} draft questions (${res.errors?.length || 0} errors).`);
      await loadQuestions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <section aria-label="Question bank management">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 style={{ margin: '0 0 4px 0' }}>Question Bank &amp; SME Review</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Only <strong>approved</strong> questions can appear in live assessments. Showing {questions.length} questions.
            </p>
          </div>
          <div className="inline-controls">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                const targetCompId = compFilter || competencies[0]?.id;
                if (!targetCompId) return;
                setError('');
                setNotice('');
                const res = await apiFetch('/api/ai/draft-question', {
                  method: 'POST',
                  body: JSON.stringify({ competencyId: targetCompId, level: Number(levelFilter) || 2 })
                });
                if (!res.available) {
                  setNotice(`AI unavailable: ${res.reason}`);
                } else {
                  setNotice('AI drafted a new question into Draft status for SME review.');
                  await loadQuestions();
                }
              }}
            >
              AI Draft Question
            </button>
            <button
              type="button"
              className="btn"
              onClick={async () => {
                await apiFetch('/api/questions/bulk-approve', {
                  method: 'POST',
                  body: JSON.stringify({
                    tier: tierFilter || undefined,
                    roleId: roleFilter || undefined
                  })
                });
                setNotice('Draft questions in current filter approved.');
                await loadQuestions();
              }}
            >
              Approve Filtered Drafts
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => handleExport('json')}>
              Export JSON
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => handleExport('csv')}>
              Export CSV
            </button>
            <label className="btn" style={{ margin: 0, display: 'inline-block' }}>
              Import JSON/CSV
              <input
                type="file"
                accept=".json,.csv"
                onChange={handleImportFile}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 14 }}>
          <div>
            <label htmlFor="qb-tier">Tier</label>
            <select id="qb-tier" value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}>
              <option value="">All tiers</option>
              <option value="core">Core</option>
              <option value="vertical">Vertical</option>
            </select>
          </div>
          <div>
            <label htmlFor="qb-role">Role</label>
            <select id="qb-role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">All roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="qb-comp">Competency</label>
            <select id="qb-comp" value={compFilter} onChange={(e) => setCompFilter(e.target.value)}>
              <option value="">All competencies</option>
              {competencies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="qb-level">Level</label>
            <select id="qb-level" value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
              <option value="">All levels</option>
              <option value="1">Level 1 (Foundation)</option>
              <option value="2">Level 2 (Practitioner)</option>
              <option value="3">Level 3 (Advanced)</option>
            </select>
          </div>
          <div>
            <label htmlFor="qb-type">Question Type</label>
            <select id="qb-type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">All types</option>
              <option value="single_best">Single best</option>
              <option value="multiple_select">Multiple select</option>
              <option value="ordering">Ordering</option>
              <option value="written_scenario">Written scenario</option>
            </select>
          </div>
          <div>
            <label htmlFor="qb-status">Status</label>
            <select id="qb-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="approved">Approved</option>
              <option value="retired">Retired</option>
            </select>
          </div>
          <div>
            <label htmlFor="qb-search">Search stem or rationale</label>
            <input
              id="qb-search"
              type="text"
              placeholder="Search keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {notice && (
        <div className="card" role="status" style={{ borderColor: '#4ac26b', background: '#dafbe1' }}>
          {notice}
        </div>
      )}
      {error && (
        <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card">Loading questions...</div>
      ) : (
        questions.map((q) => (
          <article key={q.id} className="card">
            <div className="card-header">
              <div className="inline-controls">
                <span className={`badge ${q.status === 'approved' ? 'badge-approved' : q.status === 'retired' ? 'badge-critical' : 'badge-draft'}`}>
                  {q.status}
                </span>
                <span className="badge">{q.tier === 'core' ? 'Core' : q.roleName || 'Vertical'}</span>
                <span className="badge">Level {q.level}</span>
                <span className="badge">{q.type.replace('_', ' ')}</span>
                <span className="badge">v{q.version}</span>
              </div>
              <div className="inline-controls" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>
                  Item analysis: {q.itemAnalysis.attemptsCount} attempts
                  {q.itemAnalysis.pctCorrect !== null ? `, ${q.itemAnalysis.pctCorrect}% correct` : ''}
                  {` (${q.itemAnalysis.flagStatus.replace('_', ' ')})`}
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '8px 0 4px 0' }}>
              <strong>Competency:</strong> {q.competencyName}
            </p>

            {editingId === q.id ? (
              <div style={{ marginTop: 10 }}>
                <label htmlFor={`edit-stem-${q.id}`}>Question Stem</label>
                <textarea
                  id={`edit-stem-${q.id}`}
                  rows={3}
                  value={editStem}
                  onChange={(e) => setEditStem(e.target.value)}
                />
                <div className="grid-2" style={{ marginTop: 8 }}>
                  <div>
                    <label htmlFor={`edit-level-${q.id}`}>Level</label>
                    <select
                      id={`edit-level-${q.id}`}
                      value={editLevel}
                      onChange={(e) => setEditLevel(Number(e.target.value) as 1 | 2 | 3)}
                    >
                      <option value={1}>Level 1</option>
                      <option value={2}>Level 2</option>
                      <option value={3}>Level 3</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`edit-src-${q.id}`}>Source Reference</label>
                    <input
                      id={`edit-src-${q.id}`}
                      type="text"
                      value={editSource}
                      onChange={(e) => setEditSource(e.target.value)}
                    />
                  </div>
                </div>
                <label htmlFor={`edit-rat-${q.id}`} style={{ marginTop: 8 }}>
                  Rationale
                </label>
                <textarea
                  id={`edit-rat-${q.id}`}
                  rows={2}
                  value={editRationale}
                  onChange={(e) => setEditRationale(e.target.value)}
                />
                <div className="inline-controls" style={{ marginTop: 10 }}>
                  <button type="button" className="btn" onClick={() => saveEdit(q.id)}>
                    Save Changes
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p style={{ fontWeight: 500, margin: '6px 0 10px 0' }}>{q.stem}</p>

                {q.options.length > 0 && (
                  <ul style={{ margin: '0 0 10px 0', paddingLeft: 20 }}>
                    {q.options.map((opt) => {
                      const isCorrect = q.correctAnswer.optionIds?.includes(opt.id);
                      const orderPos = q.correctAnswer.orderedIds?.indexOf(opt.id);
                      return (
                        <li key={opt.id} style={{ marginBottom: 4 }}>
                          <strong>{opt.id.toUpperCase()}.</strong> {opt.text}{' '}
                          {isCorrect && <span className="badge badge-approved">Correct</span>}
                          {orderPos !== undefined && orderPos >= 0 && (
                            <span className="badge badge-approved">Step {orderPos + 1}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}

                {q.rubric && q.rubric.length > 0 && (
                  <div className="indicator-box" style={{ marginBottom: 10 }}>
                    <div className="indicator-level">Published Scoring Rubric</div>
                    {q.rubric.map((r, i) => (
                      <div key={i} style={{ marginTop: 4 }}>
                        <strong>{r.criterion} ({r.maxPoints} pts):</strong> {r.description}
                      </div>
                    ))}
                  </div>
                )}

                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: '0 0 10px 0' }}>
                  <strong>Rationale:</strong> {q.rationale}
                  {q.sourceReference ? ` | Source: ${q.sourceReference}` : ''}
                </p>

                <div className="inline-controls">
                  <button type="button" className="btn btn-secondary" onClick={() => startEdit(q)}>
                    Edit
                  </button>
                  {q.status !== 'approved' && (
                    <button type="button" className="btn" onClick={() => handleTransition(q.id, 'approved')}>
                      Approve
                    </button>
                  )}
                  {q.status !== 'retired' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleTransition(q.id, 'retired')}
                    >
                      Retire
                    </button>
                  )}
                  {q.status === 'retired' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleTransition(q.id, 'draft')}
                    >
                      Return to Draft
                    </button>
                  )}
                </div>
              </>
            )}
          </article>
        ))
      )}
    </section>
  );
}
