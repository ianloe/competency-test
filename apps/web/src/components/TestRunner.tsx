import { useEffect, useState, useRef, useCallback } from 'react';

interface RunnerQuestion {
  index: number;
  id: string;
  competencyId: string;
  competencyName: string;
  level: number;
  type: 'single_best' | 'multiple_select' | 'ordering' | 'written_scenario';
  stem: string;
  options: { id: string; text: string }[];
  savedAnswer: { optionIds?: string[]; orderedIds?: string[] } | null;
  writtenText: string;
  isFlagged: boolean;
}

interface SessionPayload {
  session: {
    id: string;
    tier: 'core' | 'vertical';
    status: string;
    remainingSeconds: number;
  };
  questions: RunnerQuestion[];
}

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  initialData: SessionPayload;
  onExit: () => void;
}

export default function TestRunner({ apiFetch, initialData, onExit }: Props) {
  const [questions, setQuestions] = useState<RunnerQuestion[]>(initialData.questions);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(initialData.session.remainingSeconds);
  const [saveStatus, setSaveStatus] = useState('All changes saved');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const textTimerRef = useRef<number | null>(null);
  const currentQ = questions[currentIdx];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const persistResponse = useCallback(
    async (
      questionId: string,
      patch: {
        selectedAnswer?: { optionIds?: string[]; orderedIds?: string[] } | null;
        writtenText?: string;
        isFlagged?: boolean;
      }
    ) => {
      try {
        setSaveStatus('Saving...');
        setError('');
        await apiFetch(`/api/assessments/sessions/${initialData.session.id}/response`, {
          method: 'PUT',
          body: JSON.stringify({ questionId, ...patch })
        });
        setSaveStatus('Saved');
      } catch (err) {
        setSaveStatus('Save failed');
        setError(err instanceof Error ? err.message : 'Autosave failed.');
      }
    },
    [apiFetch, initialData.session.id]
  );

  const handleSingleSelect = (optionId: string) => {
    const updated = { optionIds: [optionId] };
    setQuestions((prev) =>
      prev.map((q) => (q.id === currentQ.id ? { ...q, savedAnswer: updated } : q))
    );
    persistResponse(currentQ.id, { selectedAnswer: updated });
  };

  const handleMultiSelect = (optionId: string) => {
    const existing = currentQ.savedAnswer?.optionIds || [];
    const next = existing.includes(optionId)
      ? existing.filter((id) => id !== optionId)
      : [...existing, optionId];
    const updated = { optionIds: next };
    setQuestions((prev) =>
      prev.map((q) => (q.id === currentQ.id ? { ...q, savedAnswer: updated } : q))
    );
    persistResponse(currentQ.id, { selectedAnswer: updated });
  };

  const getCurrentOrder = (q: RunnerQuestion): string[] =>
    q.savedAnswer?.orderedIds && q.savedAnswer.orderedIds.length === q.options.length
      ? q.savedAnswer.orderedIds
      : q.options.map((o) => o.id);

  const moveOrderItem = (pos: number, direction: -1 | 1) => {
    const order = [...getCurrentOrder(currentQ)];
    const target = pos + direction;
    if (target < 0 || target >= order.length) return;
    [order[pos], order[target]] = [order[target], order[pos]];
    const updated = { orderedIds: order };
    setQuestions((prev) =>
      prev.map((q) => (q.id === currentQ.id ? { ...q, savedAnswer: updated } : q))
    );
    persistResponse(currentQ.id, { selectedAnswer: updated });
  };

  const handleWrittenChange = (val: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === currentQ.id ? { ...q, writtenText: val } : q))
    );
    if (textTimerRef.current) window.clearTimeout(textTimerRef.current);
    textTimerRef.current = window.setTimeout(() => {
      persistResponse(currentQ.id, { writtenText: val });
    }, 500);
  };

  const toggleFlag = () => {
    const nextFlag = !currentQ.isFlagged;
    setQuestions((prev) =>
      prev.map((q) => (q.id === currentQ.id ? { ...q, isFlagged: nextFlag } : q))
    );
    persistResponse(currentQ.id, { isFlagged: nextFlag });
  };

  const handleSubmit = async () => {
    if (!window.confirm('Submit this assessment section? You cannot change your answers after submission.')) {
      return;
    }
    try {
      setSubmitting(true);
      await apiFetch(`/api/assessments/sessions/${initialData.session.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({})
      });
      onExit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
      setSubmitting(false);
    }
  };

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  if (!currentQ) {
    return (
      <div className="card">
        <p>No questions available in this session.</p>
        <button type="button" className="btn" onClick={onExit}>
          Return to Hub
        </button>
      </div>
    );
  }

  return (
    <section aria-label="Assessment runner">
      <div className="card">
        <div className="card-header">
          <div>
            <strong>
              Question {currentIdx + 1} of {questions.length}
            </strong>
            <span style={{ marginLeft: 12, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {currentQ.competencyName}
            </span>
          </div>
          <div className="inline-controls">
            <span className="badge" aria-live="polite">
              {saveStatus}
            </span>
            <span
              className={`badge ${remainingSeconds < 300 ? 'badge-critical' : ''}`}
              aria-label="Time remaining"
            >
              Time left: {timeFormatted}
            </span>
            <button type="button" className="btn btn-secondary" onClick={onExit}>
              Save &amp; Exit
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
          {error}
        </div>
      )}

      <div className="card">
        <div className="card-header" style={{ marginBottom: 12 }}>
          <span className="badge">{currentQ.type.replace('_', ' ')}</span>
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={currentQ.isFlagged}
            onClick={toggleFlag}
          >
            {currentQ.isFlagged ? 'Flagged for review' : 'Flag for review'}
          </button>
        </div>

        <h2 style={{ fontSize: '1.1rem', marginTop: 0 }}>{currentQ.stem}</h2>

        {currentQ.type === 'single_best' && (
          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className="sr-only">Choose one best answer</legend>
            {currentQ.options.map((opt) => {
              const checked = currentQ.savedAnswer?.optionIds?.[0] === opt.id;
              return (
                <label
                  key={opt.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: '10px 12px',
                    border: `1px solid ${checked ? 'var(--primary)' : 'var(--border)'}`,
                    background: checked ? 'var(--accent-bg)' : '#fff',
                    borderRadius: 6,
                    marginBottom: 8,
                    fontWeight: 400,
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name={`q-${currentQ.id}`}
                    checked={checked}
                    onChange={() => handleSingleSelect(opt.id)}
                    style={{ marginTop: 4 }}
                  />
                  <span>{opt.text}</span>
                </label>
              );
            })}
          </fieldset>
        )}

        {currentQ.type === 'multiple_select' && (
          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className="sr-only">Select all matching answers</legend>
            {currentQ.options.map((opt) => {
              const checked = currentQ.savedAnswer?.optionIds?.includes(opt.id) ?? false;
              return (
                <label
                  key={opt.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: '10px 12px',
                    border: `1px solid ${checked ? 'var(--primary)' : 'var(--border)'}`,
                    background: checked ? 'var(--accent-bg)' : '#fff',
                    borderRadius: 6,
                    marginBottom: 8,
                    fontWeight: 400,
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleMultiSelect(opt.id)}
                    style={{ marginTop: 4 }}
                  />
                  <span>{opt.text}</span>
                </label>
              );
            })}
          </fieldset>
        )}

        {currentQ.type === 'ordering' && (
          <div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Use the Up and Down buttons to place these steps in the correct sequence from Step 1 to Step{' '}
              {currentQ.options.length}.
            </p>
            {getCurrentOrder(currentQ).map((optId, pos) => {
              const opt = currentQ.options.find((o) => o.id === optId);
              if (!opt) return null;
              return (
                <div
                  key={opt.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    marginBottom: 8,
                    background: '#fff'
                  }}
                >
                  <span>
                    <strong>Step {pos + 1}:</strong> {opt.text}
                  </span>
                  <div className="inline-controls">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={pos === 0}
                      onClick={() => moveOrderItem(pos, -1)}
                      aria-label={`Move step ${pos + 1} up`}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={pos === currentQ.options.length - 1}
                      onClick={() => moveOrderItem(pos, 1)}
                      aria-label={`Move step ${pos + 1} down`}
                    >
                      Down
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {currentQ.type === 'written_scenario' && (
          <div>
            <div
              className="indicator-box"
              style={{ marginBottom: 10, borderColor: '#d4a72c', background: '#fff8c5' }}
            >
              <strong>Confidentiality reminder:</strong> Do not include personal names, NRICs, credentials or confidential customer data in your written response.
            </div>
            <label htmlFor={`written-${currentQ.id}`}>Your Written Response</label>
            <textarea
              id={`written-${currentQ.id}`}
              rows={8}
              value={currentQ.writtenText}
              onChange={(e) => handleWrittenChange(e.target.value)}
              placeholder="Write a clear, structured response addressing each part of the scenario..."
            />
          </div>
        )}

        <div className="inline-controls" style={{ marginTop: 18 }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn"
            disabled={currentIdx === questions.length - 1}
            onClick={() => setCurrentIdx((i) => i + 1)}
          >
            Next Question
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Question Navigator</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {questions.map((q, idx) => {
            const isAnswered =
              Boolean(q.savedAnswer?.optionIds?.length) ||
              Boolean(q.savedAnswer?.orderedIds?.length) ||
              q.writtenText.trim().length > 0;
            const isCurrent = idx === currentIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                style={{
                  minWidth: 36,
                  padding: '6px 8px',
                  borderRadius: 6,
                  border: isCurrent ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: q.isFlagged
                    ? '#fff8c5'
                    : isAnswered
                    ? '#dafbe1'
                    : '#fff',
                  cursor: 'pointer',
                  fontWeight: isCurrent ? 700 : 400
                }}
                aria-label={`Question ${idx + 1}${q.isFlagged ? ', flagged' : ''}${isAnswered ? ', answered' : ''}`}
              >
                {idx + 1}
                {q.isFlagged ? '*' : ''}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ borderColor: 'var(--border)' }}>
        <div className="card-header">
          <div>
            <strong>Finished reviewing all questions?</strong>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Answered{' '}
              {
                questions.filter(
                  (q) =>
                    Boolean(q.savedAnswer?.optionIds?.length) ||
                    Boolean(q.savedAnswer?.orderedIds?.length) ||
                    q.writtenText.trim().length > 0
                ).length
              }{' '}
              of {questions.length} questions. You cannot change answers after submitting.
            </div>
          </div>
          <button type="button" className="btn" disabled={submitting} onClick={handleSubmit}>
            {submitting ? 'Submitting...' : 'Submit Assessment'}
          </button>
        </div>
      </div>
    </section>
  );
}
