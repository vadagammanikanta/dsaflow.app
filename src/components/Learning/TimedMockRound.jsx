import React, { useEffect, useState } from 'react';
import { PROBLEM_HINTS } from '../../../shared/hints.js';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../services/apiClient.js';
import { SafeMarkdown } from '../../services/markdown.jsx';
import { readScopedString, STORAGE_KEYS } from '../../services/storage.js';
import { useAuth } from '../../context/AuthContext';

const RUBRIC = [
  'Did I clarify constraints and edge cases (empty, duplicates, negatives)?',
  'Did I name the right pattern before writing code?',
  'Did I state exact Time & Space complexity?',
  'Did I dry-run my logic on one small example?',
];

export default function TimedMockRound() {
  const { updateAppState, appState } = useApp();
  const { user } = useAuth();
  const uid = user?.uid || null;

  const [phase, setPhase] = useState('setup'); // setup | active | explain | done
  const [roundSize, setRoundSize] = useState(2);
  const [durationMin, setDurationMin] = useState(15);
  const [roundProblems, setRoundProblems] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(900);
  const [explanation, setExplanation] = useState('');
  const [checked, setChecked] = useState({});
  const [aiFeedback, setAiFeedback] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (phase !== 'active') return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setPhase('explain');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);

  const startRound = () => {
    const shuffled = [...PROBLEM_HINTS].sort(() => Math.random() - 0.5).slice(0, roundSize);
    setRoundProblems(shuffled);
    setCurrentIdx(0);
    setTimeLeft(durationMin * 60);
    setExplanation('');
    setChecked({});
    setAiFeedback('');
    setPhase('active');
  };

  const finishRound = () => {
    updateAppState({ mockRoundsCompleted: (appState.mockRoundsCompleted || 0) + 1 });
    setPhase('done');
  };

  const handleAiReview = async () => {
    if (!explanation.trim()) return;
    setAiLoading(true);
    setAiFeedback('');
    const currentProb = roundProblems[currentIdx] || roundProblems[0];
    try {
      const res = await apiFetch('/api/ai-chat', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'mock_interview',
          customApiKey: readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, '') || undefined,
          messages: [{
            role: 'user',
            content: `Problem: ${currentProb?.title || 'DSA Problem'}\nMy spoken/written explanation:\n${explanation.trim()}\n\nGive concise interview feedback and a score out of 10.`,
          }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI review failed.');
      setAiFeedback(data.reply || 'No feedback returned.');
    } catch (err) {
      setAiFeedback(`Could not reach AI reviewer: ${err.message}. You can still complete using the self-check rubric below.`);
    } finally {
      setAiLoading(false);
    }
  };

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');
  const current = roundProblems[currentIdx];

  return (
    <section className="mock-page">
      <div className="speedrun-hero">
        <div className="speedrun-hero-meta">
          <span className="hero-badge">
            <span className="hero-status-dot" />
            Timed Mock Round • Explain Step
          </span>
        </div>
        <h1>Practice like an actual <span className="hero-gradient-animated">interview round.</span></h1>
        <p>Solve under a real clock, then explain your solution in plain English or Hinglish before finishing. Real interviews grade communication as much as code.</p>
      </div>

      {phase === 'setup' && (
        <div className="card mock-card">
          <div className="mock-config-row">
            <div>
              <span className="battle-control-label">Round Length</span>
              <div className="battle-size-pills">
                {[15, 25, 45].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`battle-size-pill${durationMin === m ? ' is-active' : ''}`}
                    onClick={() => setDurationMin(m)}
                  >
                    {m} min
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="battle-control-label">Problems</span>
              <div className="battle-size-pills">
                {[2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`battle-size-pill${roundSize === n ? ' is-active' : ''}`}
                    onClick={() => setRoundSize(n)}
                  >
                    {n} problems
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="rev-empty">Completed rounds logged: <strong>{appState.mockRoundsCompleted || 0}</strong> (counts toward your Readiness Score).</p>
          <button type="button" className="btn btn-primary" onClick={startRound}>
            Start Timed Mock Round →
          </button>
        </div>
      )}

      {phase === 'active' && current && (
        <div className="card mock-card">
          <div className="speedrun-hud">
            <span className="speedrun-pill">Problem {currentIdx + 1} / {roundProblems.length}</span>
            <span className={`speedrun-pill${timeLeft <= 120 ? ' is-danger' : ' is-accent'}`}>⏱ {mm}:{ss}</span>
          </div>
          <h2>{current.title}</h2>
          <p className="rev-empty">Difficulty: <strong>{current.difficulty}</strong> — pattern intentionally hidden during mock rounds.</p>
          <div className="mock-actions">
            <a href={current.link} target="_blank" rel="noreferrer" className="btn btn-secondary">Open on LeetCode ↗</a>
            {currentIdx < roundProblems.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => setCurrentIdx((i) => i + 1)}>
                Next Problem →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setPhase('explain')}>
                Move to Explain Step →
              </button>
            )}
          </div>
        </div>
      )}

      {phase === 'explain' && (
        <div className="card mock-card">
          <span className="proof-eyebrow">FINAL STEP • EXPLAIN YOUR SOLUTION</span>
          <h2>Walk the interviewer through your approach</h2>
          <textarea
            className="rev-textarea"
            rows={5}
            placeholder="Write in plain English or Hinglish: pattern chosen, why brute force was slower, key edge cases, and Time/Space complexity..."
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
          />
          <div className="mock-rubric">
            {RUBRIC.map((item, idx) => (
              <label key={item} className="mock-rubric-item">
                <input
                  type="checkbox"
                  checked={Boolean(checked[idx])}
                  onChange={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
          <div className="mock-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!explanation.trim() || aiLoading}
              onClick={handleAiReview}
            >
              {aiLoading ? 'Scoring...' : 'Optional: Get AI Interviewer Feedback'}
            </button>
            <button type="button" className="btn btn-primary" onClick={finishRound}>
              Complete Mock Round ✓
            </button>
          </div>
          {aiFeedback && (
            <div className="mock-feedback">
              <SafeMarkdown content={aiFeedback} />
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="card mock-card speedrun-summary">
          <span className="proof-eyebrow">MOCK ROUND LOGGED</span>
          <h2>Nice rep.</h2>
          <p className="rev-empty">
            Self-check rubric: <strong>{Object.values(checked).filter(Boolean).length}/{RUBRIC.length}</strong> checked.
            Total mock rounds completed: <strong>{appState.mockRoundsCompleted || 0}</strong>.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setPhase('setup')}>
            Start Another Round →
          </button>
        </div>
      )}
    </section>
  );
}
