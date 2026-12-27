import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { curriculum } from '../../../modules/learning/content_a2z';

export default function ProofCardModal({ userName, completedLessons = [], dayStreak = 1, problemsSolved = 0, potdStreak = 0, onClose }) {
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const byCategory = {};
    for (const lesson of curriculum) {
      const cat = lesson.category || 'Core DSA';
      if (!byCategory[cat]) byCategory[cat] = { done: 0, total: 0 };
      byCategory[cat].total += 1;
      if (completedLessons.includes(lesson.id)) byCategory[cat].done += 1;
    }
    const breakdown = Object.entries(byCategory)
      .map(([name, c]) => ({ name, done: c.done, total: c.total, pct: c.total ? Math.round((c.done / c.total) * 100) : 0 }))
      .sort((a, b) => b.pct - a.pct || b.done - a.done)
      .slice(0, 6);

    const pct = curriculum.length ? Math.round((completedLessons.length / curriculum.length) * 100) : 0;
    const rank =
      pct >= 90 ? 'Placement Ready Elite' :
      pct >= 60 ? 'Algorithm Builder' :
      pct >= 30 ? 'Pattern Spotter' :
      completedLessons.length >= 1 ? 'Momentum Starter' : 'Day One Grinder';

    return { breakdown, pct, rank };
  }, [completedLessons]);

  const handleCopy = () => {
    const lines = [
      `dsaflow.app — Verified Progress Snapshot`,
      `Builder: ${userName || 'Developer'}`,
      `Stage: ${stats.rank}`,
      `Modules Completed: ${completedLessons.length}/${curriculum.length} (${stats.pct}%)`,
      `Patterns Solved: ${problemsSolved}`,
      `Current Streak: ${dayStreak} day(s)`,
      potdStreak > 0 ? `POTD Streak: ${potdStreak} day(s)` : null,
      ``,
      `Track your DSA flow → https://dsaflow.app`,
    ].filter((l) => l !== null).join('\n');

    navigator.clipboard.writeText(lines).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `🚀 My dsaflow.app Progress Snapshot\nStage: ${stats.rank}\nModules: ${completedLessons.length}/${curriculum.length} (${stats.pct}%)\nSolved: ${problemsSolved} | Streak: ${dayStreak}d\n\nStop collecting problems. Start cracking them → https://dsaflow.app`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const modalContent = (
    <div className="proof-backdrop" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label="Progress Proof Card">
      <div className="proof-modal" onMouseDown={(e) => e.stopPropagation()}>
        <button type="button" className="proof-close" onClick={onClose} aria-label="Close">×</button>

        <div className="proof-card-surface">
          <div className="proof-top">
            <div>
              <span className="proof-eyebrow">DSAFLOW.APP • VERIFIED SNAPSHOT</span>
              <h3 className="proof-name">{userName || 'DSA Builder'}</h3>
              <span className="proof-rank">{stats.rank}</span>
            </div>
            <div className="proof-pct-ring">
              <strong>{stats.pct}%</strong>
              <small>DONE</small>
            </div>
          </div>

          <div className="proof-kpi-row">
            <div className="proof-kpi">
              <strong>{completedLessons.length}<span>/{curriculum.length}</span></strong>
              <small>Modules</small>
            </div>
            <div className="proof-kpi">
              <strong>{problemsSolved}</strong>
              <small>Problems</small>
            </div>
            <div className="proof-kpi">
              <strong>{dayStreak}<span>d</span></strong>
              <small>Streak</small>
            </div>
          </div>

          <div className="proof-bars">
            {stats.breakdown.map((row) => (
              <div key={row.name} className="proof-bar-row">
                <div className="proof-bar-label">
                  <span>{row.name}</span>
                  <span>{row.done}/{row.total}</span>
                </div>
                <div className="proof-bar-track">
                  <div className="proof-bar-fill" style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="proof-card-footer">
            <span>Every coder starts stuck. Not every coder stays there.</span>
            <strong>dsaflow.app</strong>
          </div>
        </div>

        <div className="proof-actions">
          <button type="button" className="btn btn-primary" onClick={handleCopy}>
            {copied ? '✓ Copied Snapshot' : 'Copy for LinkedIn / GitHub'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleWhatsApp}>
            Share on WhatsApp
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
