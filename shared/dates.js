// Consistent local-calendar date & ISO-8601 week helpers.
// All date keys use the user's local calendar date (YYYY-MM-DD) so streaks,
// POTD solved keys, and midnight countdowns stay aligned.

function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Format a Date object as local "YYYY-MM-DD".
 * @param {Date} [date]
 * @returns {string}
 */
export function formatLocalDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Local calendar key for today ("YYYY-MM-DD").
 * @param {Date} [now]
 * @returns {string}
 */
export function todayStr(now = new Date()) {
  return formatLocalDateKey(now);
}

/**
 * Local calendar key for yesterday ("YYYY-MM-DD").
 * @param {Date} [now]
 * @returns {string}
 */
export function yesterdayStr(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  return formatLocalDateKey(d);
}

/**
 * Compute ISO-8601 week key ("YYYY-Www"), e.g. "2026-W52".
 * Uses local calendar date fields to avoid UTC off-by-one shifts.
 * @param {Date} [now]
 * @returns {string}
 */
export function getIsoWeekKey(now = new Date()) {
  // Represent local Y-M-D in UTC midnight to run pure ISO-8601 arithmetic without DST drift.
  const utc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = utc.getUTCDay() || 7; // Sunday = 7
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum); // Nearest Thursday decides ISO year
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc - yearStart) / 86_400_000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${pad2(weekNo)}`;
}

/**
 * Milliseconds remaining until next local midnight.
 * @param {Date} [now]
 * @returns {number}
 */
export function msUntilNextLocalMidnight(now = new Date()) {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

/**
 * Day-of-year index based on local calendar date (0-based).
 * @param {Date} [now]
 * @returns {number}
 */
export function getLocalDayOfYear(now = new Date()) {
  const start = Date.UTC(now.getFullYear(), 0, 1);
  const current = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((current - start) / 86_400_000);
}

/**
 * Compute updated streak given lastActive ("YYYY-MM-DD") and currentStreak.
 * @param {string|null} lastActive
 * @param {number} currentStreak
 * @param {Date} [now]
 * @returns {number}
 */
export function computeStreak(lastActive, currentStreak, now = new Date()) {
  const today = todayStr(now);
  const yesterday = yesterdayStr(now);
  if (lastActive === today) return Math.max(1, currentStreak || 1);
  if (lastActive === yesterday) return Math.max(0, currentStreak || 0) + 1;
  return 1;
}

/**
 * Days left until an interview date ("YYYY-MM-DD") measured in local calendar days.
 * @param {string|null} interviewDate
 * @param {Date} [now]
 * @returns {number|null}
 */
export function daysUntilDateKey(interviewDate, now = new Date()) {
  if (!interviewDate || typeof interviewDate !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(interviewDate.trim());
  if (!match) return null;
  const target = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((target - today) / 86_400_000));
}
