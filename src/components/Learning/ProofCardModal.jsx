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
      `🚀 My dsaflow.app Progress Snapshot\nStage: ${stats.rank}\nModules: ${completedLessons.length}/${curriculum.length} (${stats.pct}%)\nSolved: ${problemsSolved} | Streak: ${dayStreak}d\n\nStop collecting problems. Start cracking them → https://www.dsaflow.app`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPng = () => {
    const size = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#171410';
    ctx.fillRect(0, 0, size, size);

    const gAmber = ctx.createRadialGradient(180, 180, 20, 180, 180, 560);
    gAmber.addColorStop(0, 'rgba(224, 154, 60, 0.22)');
    gAmber.addColorStop(1, 'rgba(23, 20, 16, 0)');
    ctx.fillStyle = gAmber;
    ctx.fillRect(0, 0, size, size);

    const gLav = ctx.createRadialGradient(900, 900, 20, 900, 900, 540);
    gLav.addColorStop(0, 'rgba(154, 116, 232, 0.20)');
    gLav.addColorStop(1, 'rgba(23, 20, 16, 0)');
    ctx.fillStyle = gLav;
    ctx.fillRect(0, 0, size, size);

    const pad = 72;
    const cardW = size - pad * 2;
    const cardH = size - pad * 2;
    ctx.strokeStyle = 'rgba(224, 154, 60, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(pad, pad, cardW, cardH, 34);
    ctx.fillStyle = 'rgba(27, 23, 18, 0.92)';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e09a3c';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.fillText('DSAFLOW.APP  •  VERIFIED SNAPSHOT', pad + 54, pad + 78);

    ctx.fillStyle = '#f5f0e8';
    ctx.font = '800 54px system-ui, -apple-system, sans-serif';
    ctx.fillText((userName || 'DSA Builder').slice(0, 24), pad + 54, pad + 148);

    ctx.fillStyle = '#9a74e8';
    ctx.font = '700 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(stats.rank, pad + 54, pad + 194);

    const rx = pad + cardW - 110;
    const ry = pad + 126;
    ctx.beginPath();
    ctx.arc(rx, ry, 62, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 10;
    ctx.stroke();

    if (stats.pct > 0) {
      ctx.beginPath();
      ctx.arc(rx, ry, 62, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.min(100, stats.pct)) / 100);
      ctx.strokeStyle = '#e09a3c';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.fillStyle = '#f5f0e8';
    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${stats.pct}%`, rx, ry + 11);
    ctx.textAlign = 'left';

    const kpis = [
      { label: 'MODULES', val: `${completedLessons.length}/${curriculum.length}` },
      { label: 'PROBLEMS', val: `${problemsSolved}` },
      { label: 'STREAK', val: `${dayStreak}d` },
    ];
    const kpiY = pad + 246;
    const gap = 22;
    const kpiW = (cardW - 108 - gap * 2) / 3;
    kpis.forEach((k, idx) => {
      const kx = pad + 54 + idx * (kpiW + gap);
      ctx.beginPath();
      ctx.roundRect(kx, kpiY, kpiW, 126, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#f5f0e8';
      ctx.font = '800 44px system-ui, -apple-system, sans-serif';
      ctx.fillText(k.val, kx + 24, kpiY + 66);

      ctx.fillStyle = '#9a9082';
      ctx.font = '700 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(k.label, kx + 24, kpiY + 102);
    });

    let barY = pad + 422;
    stats.breakdown.slice(0, 5).forEach((row) => {
      ctx.fillStyle = '#f5f0e8';
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(row.name, pad + 54, barY);

      ctx.fillStyle = '#b0a898';
      ctx.textAlign = 'right';
      ctx.fillText(`${row.done}/${row.total}`, pad + cardW - 54, barY);
      ctx.textAlign = 'left';

      ctx.beginPath();
      ctx.roundRect(pad + 54, barY + 14, cardW - 108, 12, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();

      const fillW = Math.max(8, Math.round(((cardW - 108) * row.pct) / 100));
      if (row.pct > 0) {
        ctx.beginPath();
        ctx.roundRect(pad + 54, barY + 14, fillW, 12, 6);
        ctx.fillStyle = '#4dbb8a';
        ctx.fill();
      }
      barY += 68;
    });

    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad + 54, pad + cardH - 86);
    ctx.lineTo(pad + cardW - 54, pad + cardH - 86);
    ctx.stroke();

    ctx.fillStyle = '#9a9082';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('Every coder starts stuck. Not every coder stays there.', pad + 54, pad + cardH - 42);

    ctx.fillStyle = '#e09a3c';
    ctx.font = '800 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('www.dsaflow.app', pad + cardW - 54, pad + cardH - 42);
    ctx.textAlign = 'left';

    const link = document.createElement('a');
    link.download = `dsaflow-proof-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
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
          <button type="button" className="btn btn-primary" onClick={handleDownloadPng}>
            ↓ Download PNG
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleCopy}>
            {copied ? '✓ Copied Text' : 'Copy Text'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleWhatsApp}>
            WhatsApp
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
