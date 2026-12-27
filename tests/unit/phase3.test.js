import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReadinessScore,
  computeGhostComparison,
  computeSprintSchedule,
  computeConsistencyMetrics,
} from '../../shared/readiness.js';

describe('Phase 3 — Honest readiness, ghost race, sprint planner & consistency metrics', () => {
  it('excludes hinted solves from unassisted readiness credit and stays bounded 0-100', () => {
    const empty = computeReadinessScore({});
    assert.equal(empty.score, 0);
    assert.equal(empty.unassistedCount, 0);

    const mixed = computeReadinessScore({
      solvedIds: ['two-sum', 'valid-parentheses', 'binary-search'],
      hintsUsed: { 'two-sum': { maxStep: 2 }, 'binary-search': { maxStep: 0 } },
      completedLessonsCount: 21,
      totalLessonsCount: 42,
      patternSolvedCount: 30,
      targetCoreProblems: 30,
      mockRoundsCompleted: 2,
    });
    assert.equal(mixed.unassistedCount, 2);
    assert.equal(mixed.assistedCount, 1);
    assert.ok(mixed.score > 0 && mixed.score <= 100);
    assert.equal(mixed.breakdown.unassistedPoints, Math.round((2 / 30) * 50));
  });

  it('computes Ghost Race ahead/behind status accurately', () => {
    assert.equal(computeGhostComparison(45, 0).hasGhost, false);
    const ahead = computeGhostComparison(80, 120);
    assert.equal(ahead.status, 'ahead');
    assert.equal(ahead.deltaSec, 40);
    const behind = computeGhostComparison(150, 120);
    assert.equal(behind.status, 'behind');
    assert.equal(behind.deltaSec, -30);
    assert.equal(behind.progressPct, 100);
  });

  it('caps daily sprint workload by dailyMinutes and flags overload honestly', () => {
    const modules = Array.from({ length: 10 }, (_, i) => ({ id: `m-${i}`, title: `M${i}` }));
    const tight = computeSprintSchedule({ remainingModules: modules, daysLeft: 2, dailyMinutes: 60, minutesPerModule: 30 });
    assert.equal(tight.capacityPerDay, 2);
    assert.equal(tight.overloaded, true);
    assert.equal(tight.overflowCount, 6);

    const comfortable = computeSprintSchedule({ remainingModules: modules, daysLeft: 10, dailyMinutes: 60, minutesPerModule: 30 });
    assert.equal(comfortable.overloaded, false);
    assert.equal(comfortable.overflowCount, 0);
  });

  it('computes consistency & week-over-week improvement score honestly', () => {
    const res = computeConsistencyMetrics({
      dayStreak: 5,
      bestStreak: 8,
      weeklyScores: {
        '2026-W52': { problems: 6, modules: 2, streak: 5 },
        '2026-W51': { problems: 3, modules: 2, streak: 3 },
      },
      currentWeekKey: '2026-W52',
      previousWeekKey: '2026-W51',
      unassistedCount: 4,
    });
    assert.equal(res.improvementDelta, 3);
    assert.equal(res.bestStreak, 8);
    assert.equal(res.consistencyScore, 5 * 10 + 3 * 15 + 4 * 20);
  });
});
