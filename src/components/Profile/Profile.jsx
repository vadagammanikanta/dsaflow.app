import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp, BADGES } from '../../context/AppContext';
import { curriculum, roadmapPhases } from '../../../modules/learning/content_a2z';
import { problems } from '../../../modules/arena/problems';
import { computeReadinessScore } from '../../../shared/readiness.js';
import { openRazorpayCheckout } from '../../../modules/payment/payment';
import LangLogo, { LANGUAGE_META, SUPPORTED_LANGUAGES } from '../Layout/LangLogo';
import ProofCardModal from '../Learning/ProofCardModal';
import './profile.css';

const ACCENT_OPTIONS = [
  { id: 'amber', label: 'Amber Gold' },
  { id: 'lavender', label: 'Lavender' },
  { id: 'cyan', label: 'Cyan Glow' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'rose', label: 'Crimson' },
  { id: 'sunset', label: 'Sunset' },
];

const COMPANY_OPTIONS = ['Amazon', 'Google', 'Microsoft', 'Flipkart', 'Adobe', 'Meta'];

function formatDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function Profile() {
  const { user, trial, logout, payAndUnlock } = useAuth();
  const {
    appState,
    updateAppState,
    resetProgress,
    setInterviewDate,
    interviewDaysLeft,
  } = useApp();
  const navigate = useNavigate();

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [showProofCard, setShowProofCard] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [toast, setToast] = useState('');
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const displayName = appState.leaderboardName?.trim() || user?.name || 'Developer';
  const avatarInitial = displayName ? displayName[0].toUpperCase() : 'U';
  const avatarAccent = appState.avatarAccent || 'amber';
  const isPaid = Boolean(trial?.isPaid);

  const completedLessons = appState.completedLessons || [];
  const totalLessons = curriculum.length || 42;
  const curriculumPct = totalLessons ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

  const patternSolvedCount = useMemo(
    () => Object.values(appState.patternProgress || {}).reduce((acc, p) => acc + (p.done?.length || 0), 0),
    [appState.patternProgress]
  );

  const solvedIds = useMemo(
    () => Array.from(new Set([
      ...Object.keys(appState.solveTimes || {}),
      ...Object.values(appState.potdSolved || {}),
    ])),
    [appState.solveTimes, appState.potdSolved]
  );

  const readiness = useMemo(
    () => computeReadinessScore({
      solvedIds,
      hintsUsed: appState.hintsUsed,
      completedLessonsCount: completedLessons.length,
      totalLessonsCount: totalLessons,
      patternSolvedCount,
      mockRoundsCompleted: appState.mockRoundsCompleted || 0,
    }),
    [solvedIds, appState.hintsUsed, completedLessons.length, totalLessons, patternSolvedCount, appState.mockRoundsCompleted]
  );

  const dayStreak = appState.dayStreak || 1;
  const bestStreak = Math.max(appState.bestStreak || 1, dayStreak);
  const earnedSet = useMemo(() => new Set(appState.earnedBadges || []), [appState.earnedBadges]);

  const streakTier =
    dayStreak >= 30 ? 'LEGEND' :
    dayStreak >= 14 ? 'BLAZING' :
    dayStreak >= 7 ? 'ON FIRE' :
    dayStreak >= 3 ? 'MOMENTUM' : 'STARTER';

  const phaseMastery = useMemo(
    () => roadmapPhases.map((phase, idx) => {
      const done = phase.nodes.filter((id) => completedLessons.includes(id)).length;
      const total = phase.nodes.length || 1;
      return {
        idx,
        label: phase.label,
        done,
        total,
        pct: Math.round((done / total) * 100),
      };
    }),
    [completedLessons]
  );

  const personalBests = useMemo(() => {
    const entries = Object.entries(appState.solveTimes || {});
    return entries
      .map(([problemId, sec]) => {
        const meta = problems.find((p) => p.id === problemId);
        return {
          id: problemId,
          title: meta?.title || problemId.replace(/-/g, ' '),
          difficulty: meta?.difficulty || 'Arena',
          sec: Number(sec) || 0,
        };
      })
      .filter((e) => e.sec > 0)
      .sort((a, b) => a.sec - b.sec);
  }, [appState.solveTimes]);

  const startEditName = () => {
    setNameDraft(displayName);
    setEditingName(true);
  };

  const saveDisplayName = (e) => {
    e.preventDefault();
    const cleaned = nameDraft.trim().slice(0, 48);
    if (!cleaned) return;
    updateAppState({ leaderboardName: cleaned });
    setEditingName(false);
    showToast('Display name updated');
  };

  const toggleCompany = (company) => {
    const current = Array.isArray(appState.targetCompanies) ? appState.targetCompanies : [];
    const next = current.includes(company)
      ? current.filter((c) => c !== company)
      : [...current, company];
    updateAppState({ targetCompanies: next });
  };

  const handleThemeSwitch = (nextTheme) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('dsaflow_theme', nextTheme);
  };

  const handleExportProgress = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'dsaflow.app',
      displayName,
      email: user?.email || '',
      state: appState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsaflow-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progress exported as JSON');
  };

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const checkoutResp = await openRazorpayCheckout(user);
      await payAndUnlock(checkoutResp);
      showToast('Lifetime Premium unlocked!');
    } catch (err) {
      if (err?.message) showToast(err.message);
    } finally {
      setUpgrading(false);
    }
  };

  const currentLang = LANGUAGE_META[appState.selectedLanguage] || LANGUAGE_META.javascript;

  return (
    <section className="tab-pane active profile-page" id="profile">
      {toast && (
        <div className="profile-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {/* ── Hero Identity Banner ── */}
      <div className="profile-hero">
        <div className="profile-hero-glow" aria-hidden="true" />
        <div className="profile-hero-main">
          <div className="profile-avatar-block">
            <div className={`profile-avatar accent-${avatarAccent}`}>
              <span>{avatarInitial}</span>
              <span className="profile-avatar-lang" title={`Practicing in ${currentLang.name}`}>
                <LangLogo lang={currentLang.id} size={20} />
              </span>
            </div>
            <div className="profile-accent-swatches" role="group" aria-label="Avatar ring accent">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.label}
                  aria-label={`Use ${opt.label} avatar ring`}
                  aria-pressed={avatarAccent === opt.id}
                  className={`profile-swatch accent-${opt.id} ${avatarAccent === opt.id ? 'is-selected' : ''}`}
                  onClick={() => updateAppState({ avatarAccent: opt.id })}
                />
              ))}
            </div>
          </div>

          <div className="profile-identity">
            <div className="profile-chip-row">
              <span className={`profile-status-pill ${(isPaid || trial?.isFreeTier) ? 'is-pro' : 'is-trial'}`}>
                {isPaid ? '● Lifetime Pro' : trial?.isFreeTier ? '● Free Tier · Open Access' : '● Free Trial Account'}
              </span>
              <span className="profile-streak-pill">
                🔥 {dayStreak}d Streak · {streakTier}
              </span>
            </div>

            {editingName ? (
              <form className="profile-name-form" onSubmit={saveDisplayName}>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={48}
                  autoFocus
                  placeholder="Your display name"
                  aria-label="Display name"
                />
                <button type="submit" className="btn btn-primary btn-sm">Save</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingName(false)}>Cancel</button>
              </form>
            ) : (
              <div className="profile-name-row">
                <h1>{displayName}</h1>
                <button
                  type="button"
                  className="profile-edit-btn"
                  onClick={startEditName}
                  title="Edit display name"
                  aria-label="Edit display name"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                  Edit
                </button>
              </div>
            )}

            <p className="profile-email">{user?.email || 'Signed in'}</p>

            <div className="profile-hero-meta">
              <span>
                <LangLogo lang={currentLang.id} size={14} />
                {currentLang.name}
              </span>
              <span>•</span>
              <span>{appState.dailyMinutes || 60} min/day goal</span>
              {appState.placementResult?.level && (
                <>
                  <span>•</span>
                  <span>Level: {appState.placementResult.level}</span>
                </>
              )}
              {interviewDaysLeft !== null && interviewDaysLeft >= 0 && (
                <>
                  <span>•</span>
                  <span>{interviewDaysLeft}d to placement</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="profile-hero-actions">
          <button type="button" className="btn btn-primary" onClick={() => setShowProofCard(true)}>
            View Proof Card
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/learn')}>
            Continue Learning →
          </button>
          {!isPaid && !trial?.isFreeTier && (
            <button type="button" className="btn profile-upgrade-btn" onClick={handleUpgrade} disabled={upgrading}>
              {upgrading ? 'Opening...' : (
                <>Upgrade <span className="upgrade-strike">₹499</span> <strong>₹99</strong></>
              )}
            </button>
          )}
        </div>
      </div>

      {/* ── Real KPI Grid ── */}
      <div className="profile-kpi-grid">
        <div className="profile-kpi-card">
          <span className="profile-kpi-label">Modules Completed</span>
          <strong>{completedLessons.length}<span>/{totalLessons}</span></strong>
          <div className="profile-kpi-bar"><div style={{ width: `${curriculumPct}%` }} /></div>
          <small>{curriculumPct}% of curriculum</small>
        </div>
        <div className="profile-kpi-card">
          <span className="profile-kpi-label">Pattern Problems</span>
          <strong>{patternSolvedCount}</strong>
          <small>Tracked across 26 patterns</small>
        </div>
        <div className="profile-kpi-card">
          <span className="profile-kpi-label">Readiness Score</span>
          <strong className="accent-text">{readiness.score}<span>/100</span></strong>
          <small>{readiness.band}</small>
        </div>
        <div className="profile-kpi-card">
          <span className="profile-kpi-label">Day / Best Streak</span>
          <strong>{dayStreak}d<span> · {bestStreak}d</span></strong>
          <small>POTD streak: {appState.potdStreak || 0}d</small>
        </div>
        <div className="profile-kpi-card">
          <span className="profile-kpi-label">Unassisted Solves</span>
          <strong>{readiness.unassistedCount}</strong>
          <small>{readiness.assistedCount} solved with hints</small>
        </div>
        <div className="profile-kpi-card">
          <span className="profile-kpi-label">Mocks &amp; Quiz Best</span>
          <strong>{appState.mockRoundsCompleted || 0}<span> · {appState.quizHighScore || 0}%</span></strong>
          <small>{(appState.mistakeJournal || []).length} journal notes</small>
        </div>
      </div>

      {/* ── Two-column Workspace ── */}
      <div className="profile-grid">
        {/* Default Practice Language Selector */}
        <div className="profile-panel profile-panel-wide">
          <div className="profile-panel-head">
            <div>
              <h2>Default Practice Language</h2>
              <p>Applied automatically across Learn code blocks, Coding Arena, and your header switcher.</p>
            </div>
          </div>
          <div className="profile-lang-grid" role="radiogroup" aria-label="Default programming language">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const meta = LANGUAGE_META[lang];
              const isSelected = appState.selectedLanguage === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`profile-lang-card ${isSelected ? 'is-active' : ''}`}
                  onClick={() => {
                    updateAppState({ selectedLanguage: lang });
                    showToast(`Default language set to ${meta.name}`);
                  }}
                >
                  <div className="profile-lang-icon">
                    <LangLogo lang={lang} size={32} />
                  </div>
                  <div className="profile-lang-copy">
                    <strong>{meta.name}</strong>
                    <small>{meta.tagline}</small>
                  </div>
                  <span className="profile-lang-check" aria-hidden="true">
                    {isSelected ? '✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Study Goals & Preferences */}
        <div className="profile-panel">
          <div className="profile-panel-head">
            <div>
              <h2>Study Preferences</h2>
              <p>Synced securely with your account.</p>
            </div>
          </div>

          <div className="profile-pref-group">
            <div className="profile-pref-label">
              <span>Daily Study Goal</span>
              <strong>{appState.dailyMinutes || 60} min / day</strong>
            </div>
            <input
              type="range"
              min="30"
              max="240"
              step="15"
              value={appState.dailyMinutes || 60}
              onChange={(e) => updateAppState({ dailyMinutes: Number(e.target.value) })}
              className="profile-range"
              aria-label="Daily study goal in minutes"
            />
          </div>

          <div className="profile-pref-group">
            <div className="profile-pref-label">
              <span>Target Companies</span>
              <small>{(appState.targetCompanies || []).length} selected</small>
            </div>
            <div className="profile-chip-select">
              {COMPANY_OPTIONS.map((co) => {
                const active = (appState.targetCompanies || []).includes(co);
                return (
                  <button
                    key={co}
                    type="button"
                    aria-pressed={active}
                    className={`profile-company-chip ${active ? 'is-active' : ''}`}
                    onClick={() => toggleCompany(co)}
                  >
                    {co}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="profile-pref-group">
            <div className="profile-pref-label">
              <span>Placement Date</span>
              {interviewDaysLeft !== null && interviewDaysLeft >= 0 && (
                <small>{interviewDaysLeft} days left</small>
              )}
            </div>
            <div className="profile-date-row">
              <input
                type="date"
                className="profile-date-input"
                value={appState.interviewDate || ''}
                onChange={(e) => setInterviewDate(e.target.value || null)}
                aria-label="Target placement date"
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/placement')}>
                Retake Diagnostic
              </button>
            </div>
          </div>

          <div className="profile-pref-group">
            <div className="profile-pref-label">
              <span>Appearance</span>
            </div>
            <div className="profile-theme-switch" role="group" aria-label="Theme">
              <button
                type="button"
                className={theme === 'dark' ? 'is-active' : ''}
                onClick={() => handleThemeSwitch('dark')}
              >
                🌙 Dark Obsidian
              </button>
              <button
                type="button"
                className={theme === 'light' ? 'is-active' : ''}
                onClick={() => handleThemeSwitch('light')}
              >
                ☀️ Warm Light
              </button>
            </div>
          </div>
        </div>

        {/* 7-Phase Roadmap Mastery */}
        <div className="profile-panel">
          <div className="profile-panel-head">
            <div>
              <h2>Roadmap Mastery</h2>
              <p>Live progress across all {roadmapPhases.length} phases.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/roadmap')}>
              Open Map →
            </button>
          </div>

          <div className="profile-phase-list">
            {phaseMastery.map((phase) => (
              <button
                key={phase.idx}
                type="button"
                className="profile-phase-row"
                onClick={() => navigate('/roadmap')}
              >
                <div className="profile-phase-top">
                  <span>{phase.label}</span>
                  <strong>{phase.done}/{phase.total} ({phase.pct}%)</strong>
                </div>
                <div className="profile-phase-track">
                  <div className="profile-phase-fill" style={{ width: `${phase.pct}%` }} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Badges Showcase */}
        <div className="profile-panel profile-panel-wide">
          <div className="profile-panel-head">
            <div>
              <h2>Badges ({earnedSet.size}/{BADGES.length})</h2>
              <p>Unlocked strictly through real streaks, modules, and solved patterns.</p>
            </div>
          </div>
          <div className="profile-badges-grid">
            {BADGES.map((badge) => {
              const earned = earnedSet.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`profile-badge-card ${earned ? 'is-earned' : 'is-locked'}`}
                  style={earned ? { '--badge-color': badge.color } : undefined}
                >
                  <div className="profile-badge-icon">{badge.icon}</div>
                  <strong>{badge.name}</strong>
                  <small>{badge.desc}</small>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ghost Race Personal Bests */}
        <div className="profile-panel">
          <div className="profile-panel-head">
            <div>
              <h2>Ghost Race Personal Bests</h2>
              <p>Your fastest verified Arena runs.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/arena')}>
              Open Arena →
            </button>
          </div>

          {personalBests.length === 0 ? (
            <div className="profile-empty-state">
              <p>No Arena times recorded yet. Solve your first challenge in the Coding Arena to set a Ghost Race benchmark.</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/arena')}>
                Solve First Problem
              </button>
            </div>
          ) : (
            <div className="profile-pb-list">
              {personalBests.map((pb) => (
                <div key={pb.id} className="profile-pb-row">
                  <div>
                    <strong>{pb.title}</strong>
                    <small>{pb.difficulty}</small>
                  </div>
                  <span className="profile-pb-time">{formatDuration(pb.sec)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account & Data Controls */}
        <div className="profile-panel">
          <div className="profile-panel-head">
            <div>
              <h2>Account &amp; Data</h2>
              <p>Export your learning history or manage your session.</p>
            </div>
          </div>

          <div className="profile-actions-list">
            <button type="button" className="profile-action-row" onClick={handleExportProgress}>
              <span>Export Progress Backup (.json)</span>
              <span>↓</span>
            </button>
            <button type="button" className="profile-action-row" onClick={() => navigate('/revisions')}>
              <span>Revisions &amp; Mistake Journal ({(appState.revisionQueue || []).length})</span>
              <span>→</span>
            </button>
            <button type="button" className="profile-action-row" onClick={() => navigate('/support')}>
              <span>Help &amp; Support</span>
              <span>→</span>
            </button>
            <div className="profile-legal-links">
              <button type="button" onClick={() => navigate('/terms')}>Terms</button>
              <span>•</span>
              <button type="button" onClick={() => navigate('/privacy')}>Privacy</button>
            </div>
            <div className="profile-danger-row">
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetProgress}>
                Reset Progress
              </button>
              <button type="button" className="btn profile-signout-btn btn-sm" onClick={logout}>
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {showProofCard && (
        <ProofCardModal
          userName={displayName}
          completedLessons={completedLessons}
          dayStreak={dayStreak}
          problemsSolved={patternSolvedCount}
          potdStreak={appState.potdStreak || 0}
          onClose={() => setShowProofCard(false)}
        />
      )}
    </section>
  );
}
