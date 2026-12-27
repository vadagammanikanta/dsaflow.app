import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { MISTAKE_TAGS, REVISION_INTERVALS, getDueRevisions } from '../../../shared/revision.js';
import { PROBLEM_HINTS } from '../../../shared/hints.js';
import { todayStr } from '../../../shared/dates.js';

export default function RevisionJournal() {
  const navigate = useNavigate();
  const {
    appState,
    upsertRevisionItem,
    rateRevisionItem,
    addMistakeEntry,
    deleteMistakeEntry,
    toggleMistakeReviewed,
  } = useApp();

  const [tab, setTab] = useState('revisions'); // 'revisions' | 'mistakes'
  const [selectedHintId, setSelectedHintId] = useState(PROBLEM_HINTS[0].id);

  // Mistake form state
  const [mistakeTitle, setMistakeTitle] = useState('');
  const [mistakeTag, setMistakeTag] = useState(MISTAKE_TAGS[0]);
  const [mistakeNote, setMistakeNote] = useState('');
  const [filterTag, setFilterTag] = useState('All');

  const today = todayStr();
  const queue = useMemo(() => appState.revisionQueue || [], [appState.revisionQueue]);
  const dueItems = useMemo(() => getDueRevisions(queue, today), [queue, today]);
  const upcomingItems = useMemo(
    () => queue.filter((i) => i.nextDueDate > today).sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate)),
    [queue, today]
  );

  const mistakes = useMemo(() => {
    const all = appState.mistakeJournal || [];
    if (filterTag === 'All') return all;
    return all.filter((m) => m.tag === filterTag);
  }, [appState.mistakeJournal, filterTag]);

  const handleQueueProblem = () => {
    const prob = PROBLEM_HINTS.find((p) => p.id === selectedHintId);
    if (!prob) return;
    upsertRevisionItem({
      id: prob.id,
      title: prob.title,
      type: 'problem',
      pattern: prob.pattern,
    });
  };

  const handleAddMistake = (e) => {
    e.preventDefault();
    if (!mistakeTitle.trim() || !mistakeNote.trim()) return;
    addMistakeEntry({
      title: mistakeTitle.trim(),
      tag: mistakeTag,
      note: mistakeNote.trim(),
    });
    setMistakeTitle('');
    setMistakeNote('');
  };

  const openStuckHints = (id) => {
    window.dispatchEvent(new CustomEvent('dsaflow:open-stuck', { detail: { problemId: id } }));
  };

  return (
    <section className="rev-page">
      <div className="rev-hero">
        <div>
          <span className="proof-eyebrow">MAKE IT STICK • SPACED REPETITION</span>
          <h1>Revision Queue &amp; Mistake Journal</h1>
          <p>Review problems right before you forget them (<code>1d → 3d → 7d → 14d → 30d</code>) and turn every bug into a permanent note — in English or Hinglish.</p>
        </div>
        <div className="rev-stats">
          <div>
            <strong>{dueItems.length}</strong>
            <span>Due Today</span>
          </div>
          <div>
            <strong>{queue.length}</strong>
            <span>Tracked</span>
          </div>
          <div>
            <strong>{(appState.mistakeJournal || []).length}</strong>
            <span>Mistakes</span>
          </div>
        </div>
      </div>

      <div className="rev-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'revisions'}
          className={`rev-tab${tab === 'revisions' ? ' is-active' : ''}`}
          onClick={() => setTab('revisions')}
        >
          Spaced Revisions ({dueItems.length} due)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'mistakes'}
          className={`rev-tab${tab === 'mistakes' ? ' is-active' : ''}`}
          onClick={() => setTab('mistakes')}
        >
          Mistake Journal ({(appState.mistakeJournal || []).length})
        </button>
      </div>

      {tab === 'revisions' ? (
        <div className="rev-stack">
          <div className="card rev-add-bar">
            <select
              className="stuck-select"
              value={selectedHintId}
              onChange={(e) => setSelectedHintId(e.target.value)}
              aria-label="Pick a problem to schedule for revision"
            >
              {PROBLEM_HINTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} — {p.pattern}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-primary" onClick={handleQueueProblem}>
              + Schedule Review
            </button>
          </div>

          <div className="card rev-card">
            <div className="rev-card-head">
              <h2>Due Now</h2>
              <span className="rev-badge">{dueItems.length} item{dueItems.length === 1 ? '' : 's'}</span>
            </div>
            {dueItems.length === 0 ? (
              <p className="rev-empty">Nothing overdue today! Add a solved problem above to start spaced revision.</p>
            ) : (
              <div className="rev-list">
                {dueItems.map((item) => {
                  const days = REVISION_INTERVALS[Math.min(REVISION_INTERVALS.length - 1, item.intervalIndex || 0)];
                  return (
                    <div key={item.id} className="rev-item is-due">
                      <div className="rev-item-copy">
                        <strong>{item.title}</strong>
                        <small>{item.pattern || item.type} • Current interval: {days}d • Reviews: {item.reviewCount || 0}</small>
                      </div>
                      <div className="rev-item-actions">
                        {item.type === 'lesson' ? (
                          <button type="button" className="btn btn-secondary" onClick={() => navigate('/learn')}>Open</button>
                        ) : (
                          <button type="button" className="mission-stuck-btn" onClick={() => openStuckHints(item.id)}>Hints</button>
                        )}
                        <button type="button" className="rev-rate-btn is-forgot" onClick={() => rateRevisionItem(item.id, 'forgot')}>Forgot (1d)</button>
                        <button type="button" className="rev-rate-btn is-hard" onClick={() => rateRevisionItem(item.id, 'hard')}>Hard ({days}d)</button>
                        <button type="button" className="rev-rate-btn is-good" onClick={() => rateRevisionItem(item.id, 'good')}>Got It →</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {upcomingItems.length > 0 && (
            <div className="card rev-card">
              <div className="rev-card-head">
                <h2>Upcoming</h2>
                <span className="rev-badge rev-badge--muted">{upcomingItems.length} scheduled</span>
              </div>
              <div className="rev-list">
                {upcomingItems.map((item) => (
                  <div key={item.id} className="rev-item">
                    <div className="rev-item-copy">
                      <strong>{item.title}</strong>
                      <small>{item.pattern || item.type} • Next review: <code>{item.nextDueDate}</code></small>
                    </div>
                    <button type="button" className="rev-rate-btn is-good" onClick={() => rateRevisionItem(item.id, 'good')}>
                      Mark Reviewed
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rev-stack">
          <form className="card rev-form" onSubmit={handleAddMistake}>
            <h2>Log a Mistake</h2>
            <div className="rev-form-grid">
              <input
                type="text"
                className="stuck-search"
                placeholder="Problem or concept (e.g. Binary Search Rotated Array)"
                value={mistakeTitle}
                onChange={(e) => setMistakeTitle(e.target.value)}
                required
              />
              <select
                className="stuck-select"
                value={mistakeTag}
                onChange={(e) => setMistakeTag(e.target.value)}
              >
                {MISTAKE_TAGS.map((tag) => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
            <textarea
              className="rev-textarea"
              rows={3}
              placeholder="Write what went wrong in plain English or Hinglish (e.g. 'lo < hi lagaya tha instead of lo <= hi, last element skip ho gaya!')"
              value={mistakeNote}
              onChange={(e) => setMistakeNote(e.target.value)}
              required
            />
            <div className="rev-form-footer">
              <small>Every note saves to your account and never judges you.</small>
              <button type="submit" className="btn btn-primary">+ Save to Journal</button>
            </div>
          </form>

          <div className="rev-filter-row">
            {['All', ...MISTAKE_TAGS].map((tag) => (
              <button
                key={tag}
                type="button"
                className={`rev-filter-pill${filterTag === tag ? ' is-active' : ''}`}
                onClick={() => setFilterTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="card rev-card">
            {mistakes.length === 0 ? (
              <p className="rev-empty">No mistakes logged for this filter yet. Logging bugs is how patterns stick.</p>
            ) : (
              <div className="rev-list">
                {mistakes.map((m) => (
                  <div key={m.id} className={`rev-item${m.reviewed ? ' is-reviewed' : ''}`}>
                    <div className="rev-item-copy">
                      <div className="rev-mistake-head">
                        <strong>{m.title}</strong>
                        <span className="rev-tag-pill">{m.tag}</span>
                        <small>{m.dateKey}</small>
                      </div>
                      <p className="rev-mistake-note">{m.note}</p>
                    </div>
                    <div className="rev-item-actions">
                      <button
                        type="button"
                        className="rev-rate-btn is-good"
                        onClick={() => toggleMistakeReviewed(m.id)}
                      >
                        {m.reviewed ? 'Reviewed ✓' : 'Mark Reviewed'}
                      </button>
                      <button
                        type="button"
                        className="rev-rate-btn is-forgot"
                        onClick={() => deleteMistakeEntry(m.id)}
                        aria-label={`Delete mistake ${m.title}`}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
