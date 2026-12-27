// Honest, transparent Readiness Score derived strictly from unseen/unassisted solves and progress.
// Zero black-box weights, zero fake metrics, never presented as a placement guarantee.

export function computeReadinessScore({
  solvedIds = [],
  hintsUsed = {},
  completedLessonsCount = 0,
  totalLessonsCount = 42,
  patternSolvedCount = 0,
  targetCoreProblems = 30,
  mockRoundsCompleted = 0,
} = {}) {
  const uniqueSolved = Array.from(new Set(Array.isArray(solvedIds) ? solvedIds : []));
  const unassistedSolved = uniqueSolved.filter((id) => {
    const entry = hintsUsed?.[id];
    return !entry || !entry.maxStep || Number(entry.maxStep) === 0;
  });

  // Up to 50 pts from unassisted core problem solves (no hints opened)
  const unassistedRatio = targetCoreProblems > 0
    ? Math.min(1, unassistedSolved.length / targetCoreProblems)
    : 0;
  const unassistedPoints = Math.round(unassistedRatio * 50);

  // Up to 25 pts from curriculum coverage
  const curriculumRatio = totalLessonsCount > 0
    ? Math.min(1, completedLessonsCount / totalLessonsCount)
    : 0;
  const curriculumPoints = Math.round(curriculumRatio * 25);

  // Up to 15 pts from broader pattern practice (capped at 60 problems)
  const patternPoints = Math.round(Math.min(1, patternSolvedCount / 60) * 15);

  // Up to 10 pts from completed timed mock rounds with explanation (capped at 5 rounds)
  const mockPoints = Math.round(Math.min(1, mockRoundsCompleted / 5) * 10);

  const score = Math.min(100, unassistedPoints + curriculumPoints + patternPoints + mockPoints);

  const band =
    score >= 80 ? 'Strong Self-Tested Signal' :
    score >= 55 ? 'Building Momentum' :
    score >= 25 ? 'Early Practice' :
    'Getting Started';

  return {
    score,
    band,
    unassistedCount: unassistedSolved.length,
    assistedCount: uniqueSolved.length - unassistedSolved.length,
    breakdown: {
      unassistedPoints,
      curriculumPoints,
      patternPoints,
      mockPoints,
    },
  };
}

export function computeGhostComparison(elapsedSec, bestSec) {
  if (!Number.isFinite(bestSec) || bestSec <= 0) {
    return { hasGhost: false, progressPct: 0, deltaSec: 0, status: 'first-run' };
  }
  const safeElapsed = Math.max(0, Number(elapsedSec) || 0);
  const progressPct = Math.min(100, Math.round((safeElapsed / bestSec) * 100));
  const deltaSec = Math.round(bestSec - safeElapsed);
  return {
    hasGhost: true,
    progressPct,
    deltaSec,
    status: deltaSec >= 0 ? 'ahead' : 'behind',
  };
}

export function computeSprintSchedule({ remainingModules = [], daysLeft = 14, dailyMinutes = 60, minutesPerModule = 30 }) {
  const safeDays = Math.max(1, Math.min(90, Number(daysLeft) || 1));
  const safeMin = Math.max(30, Math.min(240, Number(dailyMinutes) || 60));
  const capacityPerDay = Math.max(1, Math.floor(safeMin / Math.max(15, minutesPerModule)));
  const totalNeededDays = Math.ceil(remainingModules.length / capacityPerDay);
  const overloaded = totalNeededDays > safeDays;

  const schedule = [];
  let idx = 0;
  for (let d = 0; d < safeDays && idx < remainingModules.length; d += 1) {
    const chunk = remainingModules.slice(idx, idx + capacityPerDay);
    idx += capacityPerDay;
    schedule.push({ dayOffset: d, modules: chunk, estMinutes: chunk.length * minutesPerModule });
  }

  return {
    capacityPerDay,
    totalNeededDays,
    overloaded,
    overflowCount: Math.max(0, remainingModules.length - idx),
    schedule,
  };
}

export function computeConsistencyMetrics({
  dayStreak = 0,
  bestStreak = 0,
  weeklyScores = {},
  currentWeekKey = '',
  previousWeekKey = '',
  unassistedCount = 0,
} = {}) {
  const cur = weeklyScores?.[currentWeekKey] || { problems: 0, modules: 0, streak: 0 };
  const prev = weeklyScores?.[previousWeekKey] || { problems: 0, modules: 0, streak: 0 };
  const curTotal = (Number(cur.problems) || 0) + (Number(cur.modules) || 0);
  const prevTotal = (Number(prev.problems) || 0) + (Number(prev.modules) || 0);
  const improvementDelta = curTotal - prevTotal;

  // Transparent consistency score: rewards daily rhythm, improvement, and unassisted effort
  const consistencyScore =
    Math.min(30, Number(dayStreak) || 0) * 10 +
    Math.max(0, improvementDelta) * 15 +
    unassistedCount * 20;

  return {
    dayStreak: Number(dayStreak) || 0,
    bestStreak: Math.max(Number(bestStreak) || 0, Number(dayStreak) || 0),
    thisWeekTotal: curTotal,
    lastWeekTotal: prevTotal,
    improvementDelta,
    consistencyScore,
  };
}
