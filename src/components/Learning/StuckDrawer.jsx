import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROBLEM_HINTS, STUCK_CATEGORIES, findHintsForProblem } from '../../../shared/hints.js';
import { useApp } from '../../context/AppContext';

const STEP_META = [
  { key: 'nudge', num: 1, label: 'Nudge' },
  { key: 'pattern', num: 2, label: 'Pattern' },
  { key: 'pseudocode', num: 3, label: 'Pseudocode' },
  { key: 'solution', num: 4, label: 'Solution' },
];

export default function StuckDrawer({ open, initialProblemId, onClose }) {
  const navigate = useNavigate();
  const { appState, recordHintUsed } = useApp();
  const [selectedId, setSelectedId] = useState(
    () => findHintsForProblem(initialProblemId)?.id || PROBLEM_HINTS[0].id
  );
  const [category, setCategory] = useState('approach');
  const [revealedStep, setRevealedStep] = useState(0); // 0..4
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!open || !initialProblemId) return;
    const match = findHintsForProblem(initialProblemId);
    if (!match) return;
    const id = setTimeout(() => {
      setSelectedId(match.id);
      setRevealedStep(0);
    }, 0);
    return () => clearTimeout(id);
  }, [open, initialProblemId]);

  const activeProblem = useMemo(
    () => findHintsForProblem(selectedId) || PROBLEM_HINTS[0],
    [selectedId]
  );

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PROBLEM_HINTS;
    return PROBLEM_HINTS.filter(
      (p) => p.title.toLowerCase().includes(q) || p.pattern.toLowerCase().includes(q)
    );
  }, [search]);

  if (!open) return null;

  const handleSelectProblem = (id) => {
    setSelectedId(id);
    setRevealedStep(0);
  };

  const handleUnlockNext = () => {
    const next = Math.min(4, revealedStep + 1);
    setRevealedStep(next);
    recordHintUsed(activeProblem.id, next, category);
  };

  const activeCat = STUCK_CATEGORIES.find((c) => c.id === category) || STUCK_CATEGORIES[1];
  const savedHint = appState.hintsUsed?.[activeProblem.id];

  return (
    <div className="stuck-backdrop" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label="Stuck? Progressive Hints">
      <div className="stuck-drawer" onMouseDown={(e) => e.stopPropagation()}>
        <div className="stuck-header">
          <div>
            <span className="proof-eyebrow">STUCK? • STEP-BY-STEP UNBLOCKER</span>
            <h2>{activeProblem.title}</h2>
            <small>{activeProblem.difficulty} • Offline hand-written hints (no AI wait)</small>
          </div>
          <button type="button" className="stuck-close" onClick={onClose} aria-label="Close hints drawer">×</button>
        </div>

        {/* Problem picker */}
        <div className="stuck-picker-row">
          <input
            type="text"
            className="stuck-search"
            placeholder={`Filter ${PROBLEM_HINTS.length} hinted problems...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filter hinted problems"
          />
          <select
            className="stuck-select"
            value={activeProblem.id}
            onChange={(e) => handleSelectProblem(e.target.value)}
            aria-label="Select problem"
          >
            {filteredList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>
        </div>

        {/* What are you stuck on? */}
        <div className="stuck-section">
          <span className="stuck-section-label">1. What are you stuck on?</span>
          <div className="stuck-cat-pills" role="tablist" aria-label="Blocker type">
            {STUCK_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className={`stuck-cat-pill${category === cat.id ? ' is-active' : ''}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="stuck-cat-tip">
            <strong>{activeCat.label} tip:</strong> {activeProblem.categories?.[category] || activeCat.tip}
          </div>
        </div>

        {/* Progressive Hint Steps */}
        <div className="stuck-section">
          <div className="stuck-steps-head">
            <span className="stuck-section-label">2. Unlock hints one step at a time</span>
            {savedHint?.maxStep > 0 && (
              <span className="stuck-used-badge">Logged: step {savedHint.maxStep}/4</span>
            )}
          </div>

          <div className="stuck-steps-list">
            {STEP_META.map((meta) => {
              const unlocked = revealedStep >= meta.num;
              return (
                <div key={meta.key} className={`stuck-step-card${unlocked ? ' is-open' : ''}`}>
                  <div className="stuck-step-top">
                    <span className="stuck-step-num">Step {meta.num}</span>
                    <strong>{meta.label}</strong>
                    {!unlocked && <span className="stuck-lock-label">Locked</span>}
                  </div>
                  {unlocked ? (
                    meta.key === 'pseudocode' ? (
                      <pre className="stuck-pre"><code>{activeProblem.steps[meta.key]}</code></pre>
                    ) : (
                      <p className="stuck-step-body">{activeProblem.steps[meta.key]}</p>
                    )
                  ) : (
                    <p className="stuck-step-placeholder">Reveal only after trying for 2 minutes.</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="stuck-footer">
          {revealedStep < 4 ? (
            <button type="button" className="btn btn-primary" onClick={handleUnlockNext}>
              Reveal Step {revealedStep + 1}: {STEP_META[revealedStep].label} →
            </button>
          ) : (
            <span className="stuck-all-done">All 4 hints unlocked — try coding it clean without peeking!</span>
          )}
          <div className="stuck-footer-links">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                onClose();
                navigate('/ai');
              }}
            >
              Ask AI Tutor
            </button>
            <a
              href={activeProblem.link}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
            >
              Open Problem ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
