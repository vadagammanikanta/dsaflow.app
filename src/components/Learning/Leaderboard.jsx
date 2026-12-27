import React, { useMemo } from 'react';
import { useApp, getWeekKey } from '../../context/AppContext';
import { addDaysToDateKey } from '../../../shared/revision.js';
import { todayStr } from '../../../shared/dates.js';
import { computeConsistencyMetrics, computeReadinessScore } from '../../../shared/readiness.js';
import { curriculum } from '../../../modules/learning/content_a2z';

export default function Leaderboard() {
  const { appState } = useApp();

  const curWeek = getWeekKey();
  const prevWeek = getWeekKey(new Date(`${addDaysToDateKey(todayStr(), -7)}T12:00:00`));

  const patternSolvedCount = useMemo(
    () => Object.values(appState.patternProgress || {}).reduce((t, p) => t + (p.done?.length || 0), 0),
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
      completedLessonsCount: (appState.completedLessons || []).length,
      totalLessonsCount: curriculum.length,
      patternSolvedCount,
      mockRoundsCompleted: appState.mockRoundsCompleted || 0,
    }),
    [solvedIds, appState.hintsUsed, appState.completedLessons, patternSolvedCount, appState.mockRoundsCompleted]
  );

  const metrics = useMemo(
    () => computeConsistencyMetrics({
      dayStreak: appState.dayStreak,
      bestStreak: appState.bestStreak,
      weeklyScores: appState.weeklyScores,
      currentWeekKey: curWeek,
      previousWeekKey: prevWeek,
      unassistedCount: readiness.unassistedCount,
    }),
    [appState.dayStreak, appState.bestStreak, appState.weeklyScores, curWeek, prevWeek, readiness.unassistedCount]
  );

  const weekEntries = useMemo(() => {
    const entries = Object.entries(appState.weeklyScores || {})
      .map(([week, val]) => ({
        week,
        problems: Number(val?.problems) || 0,
        modules: Number(val?.modules) || 0,
        total: (Number(val?.problems) || 0) + (Number(val?.modules) || 0),
        streak: Number(val?.streak) || 0,
      }))
      .sort((a, b) => b.total - a.total || b.week.localeCompare(a.week));
    return entries;
  }, [appState.weeklyScores]);

  return (
    <section className="rev-page">
      <div className="rev-hero">
        <div>
          <span className="proof-eyebrow">HONEST CONSISTENCY &amp; IMPROVEMENT BOARD</span>
          <h1>No fake accounts. Just real momentum.</h1>
          <p>
            Sample placeholder rankings were removed. This board ranks your own weeks by <strong>consistency</strong>, <strong>week-over-week improvement</strong>, and <strong>unassisted solves</strong>.
          </p>
        </div>
        <div className="rev-stats">
          <div>
            <strong>{metrics.consistencyScore}</strong>
            <span>Score</span>
          </div>
          <div>
            <strong>{metrics.improvementDelta >= 0 ? `+${metrics.improvementDelta}` : metrics.improvementDelta}</strong>
            <span>vs Last Wk</span>
          </div>
          <div>
            <strong>{readiness.unassistedCount}</strong>
            <span>No-Hint</span>
          </div>
        </div>
      </div>

      <div className="card lb-formula">
        <strong>How your Consistency Score works:</strong>{' '}
        <code>streak (capped 30d) × 10</code> + <code>week-over-week gain × 15</code> + <code>unassisted solves × 20</code>
      </div>

      <div className="card rev-card">
        <div className="rev-card-head">
          <h2>Your Best Weeks (Personal Ranking)</h2>
          <span className="rev-badge">{curWeek}</span>
        </div>
        {weekEntries.length === 0 ? (
          <p className="rev-empty">Complete a lesson or solve a problem this week to log your first verified week entry.</p>
        ) : (
          <div className="rev-list">
            {weekEntries.map((w, idx) => (
              <div key={w.week} className={`rev-item${w.week === curWeek ? ' is-due' : ''}`}>
                <div className="rev-item-copy">
                  <strong>#{idx + 1} · {w.week}{w.week === curWeek ? ' (This Week)' : ''}</strong>
                  <small>{w.problems} problems · {w.modules} modules · max streak {w.streak}d</small>
                </div>
                <span className="speedrun-pill is-accent">{w.total} completed</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card lb-note">
        <strong>Opt-in Global Board status:</strong> To protect privacy and stay honest, public global rankings are disabled until users explicitly opt into a backend-verified <code>leaderboard_public</code> collection (containing only display name, consistency score, and weekly improvement — never email or payment fields).
      </div>
    </section>
  );
}
