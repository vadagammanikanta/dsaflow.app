import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { curriculum } from '../../modules/learning/content_a2z';
import { useAuth } from './AuthContext';
import { syncProgressToCloud, loadProgressFromCloud } from '../../modules/auth/auth.js';
import {
  todayStr,
  yesterdayStr,
  getIsoWeekKey,
  computeStreak,
  getLocalDayOfYear,
  daysUntilDateKey,
} from '../../shared/dates.js';
import { readScopedJson, writeScopedJson, STORAGE_KEYS } from '../services/storage.js';
import { createRevisionItem, scheduleNextRevision, daysSinceDateKey } from '../../shared/revision.js';

const AppContext = createContext();

export function getWeekKey(now = new Date()) {
  return getIsoWeekKey(now);
}

// ── POTD rotation — deterministic by local calendar day ────
const POTD_POOL = [
  { id: 'potd-1', title: 'Two Sum', difficulty: 'Easy', pattern: 'HashMap', link: 'https://leetcode.com/problems/two-sum/', companies: ['Amazon','Google','Facebook'] },
  { id: 'potd-2', title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', pattern: 'Sliding Window', link: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', companies: ['Amazon','Microsoft'] },
  { id: 'potd-3', title: 'Contains Duplicate', difficulty: 'Easy', pattern: 'HashSet', link: 'https://leetcode.com/problems/contains-duplicate/', companies: ['Amazon'] },
  { id: 'potd-4', title: 'Longest Substring Without Repeating Chars', difficulty: 'Medium', pattern: 'Sliding Window', link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', companies: ['Amazon','Google','Uber'] },
  { id: 'potd-5', title: 'Product of Array Except Self', difficulty: 'Medium', pattern: 'Prefix/Suffix', link: 'https://leetcode.com/problems/product-of-array-except-self/', companies: ['Google','Facebook','Amazon'] },
  { id: 'potd-6', title: 'Maximum Subarray', difficulty: 'Medium', pattern: 'Kadane\'s', link: 'https://leetcode.com/problems/maximum-subarray/', companies: ['Amazon','Apple','Microsoft'] },
  { id: 'potd-7', title: 'Valid Parentheses', difficulty: 'Easy', pattern: 'Stack', link: 'https://leetcode.com/problems/valid-parentheses/', companies: ['Google','Amazon','Facebook'] },
  { id: 'potd-8', title: 'Binary Search', difficulty: 'Easy', pattern: 'Binary Search', link: 'https://leetcode.com/problems/binary-search/', companies: ['Facebook','Microsoft'] },
  { id: 'potd-9', title: 'Reverse Linked List', difficulty: 'Easy', pattern: 'Linked List', link: 'https://leetcode.com/problems/reverse-linked-list/', companies: ['Amazon','Microsoft','Adobe'] },
  { id: 'potd-10', title: 'Climbing Stairs', difficulty: 'Easy', pattern: 'Dynamic Programming', link: 'https://leetcode.com/problems/climbing-stairs/', companies: ['Amazon','Google'] },
  { id: 'potd-11', title: 'Merge Two Sorted Lists', difficulty: 'Easy', pattern: 'Linked List', link: 'https://leetcode.com/problems/merge-two-sorted-lists/', companies: ['Amazon','Microsoft'] },
  { id: 'potd-12', title: 'Number of Islands', difficulty: 'Medium', pattern: 'BFS/DFS', link: 'https://leetcode.com/problems/number-of-islands/', companies: ['Amazon','Google','Bloomberg'] },
  { id: 'potd-13', title: 'Coin Change', difficulty: 'Medium', pattern: 'Dynamic Programming', link: 'https://leetcode.com/problems/coin-change/', companies: ['Amazon','Google','Microsoft'] },
  { id: 'potd-14', title: 'Merge Intervals', difficulty: 'Medium', pattern: 'Intervals', link: 'https://leetcode.com/problems/merge-intervals/', companies: ['Google','Facebook','Microsoft'] },
  { id: 'potd-15', title: 'LRU Cache', difficulty: 'Hard', pattern: 'HashMap + DLL', link: 'https://leetcode.com/problems/lru-cache/', companies: ['Amazon','Google','Microsoft'] },
  { id: 'potd-16', title: '3Sum', difficulty: 'Medium', pattern: 'Two Pointers', link: 'https://leetcode.com/problems/3sum/', companies: ['Facebook','Amazon','Microsoft'] },
  { id: 'potd-17', title: 'Kth Largest Element in Array', difficulty: 'Medium', pattern: 'Heap/QuickSelect', link: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', companies: ['Amazon','Facebook','Google'] },
  { id: 'potd-18', title: 'Word Break', difficulty: 'Medium', pattern: 'Dynamic Programming', link: 'https://leetcode.com/problems/word-break/', companies: ['Google','Amazon','Microsoft'] },
  { id: 'potd-19', title: 'Find the Duplicate Number', difficulty: 'Medium', pattern: 'Floyd\'s Cycle', link: 'https://leetcode.com/problems/find-the-duplicate-number/', companies: ['Amazon','Google'] },
  { id: 'potd-20', title: 'Trapping Rain Water', difficulty: 'Hard', pattern: 'Two Pointers', link: 'https://leetcode.com/problems/trapping-rain-water/', companies: ['Amazon','Google','Bloomberg'] },
  { id: 'potd-21', title: 'Valid Anagram', difficulty: 'Easy', pattern: 'HashMap', link: 'https://leetcode.com/problems/valid-anagram/', companies: ['Amazon','Facebook'] },
  { id: 'potd-22', title: 'Course Schedule', difficulty: 'Medium', pattern: 'Topological Sort', link: 'https://leetcode.com/problems/course-schedule/', companies: ['Google','Amazon'] },
  { id: 'potd-23', title: 'Serialize and Deserialize Binary Tree', difficulty: 'Hard', pattern: 'BFS/DFS', link: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', companies: ['Google','Amazon','Facebook'] },
  { id: 'potd-24', title: 'Longest Palindromic Substring', difficulty: 'Medium', pattern: 'DP/Expand Around Center', link: 'https://leetcode.com/problems/longest-palindromic-substring/', companies: ['Amazon','Microsoft','Facebook'] },
  { id: 'potd-25', title: 'Jump Game', difficulty: 'Medium', pattern: 'Greedy', link: 'https://leetcode.com/problems/jump-game/', companies: ['Amazon','Microsoft'] },
  { id: 'potd-26', title: 'Lowest Common Ancestor of BST', difficulty: 'Medium', pattern: 'Tree', link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', companies: ['Amazon','Facebook'] },
  { id: 'potd-27', title: 'Combination Sum', difficulty: 'Medium', pattern: 'Backtracking', link: 'https://leetcode.com/problems/combination-sum/', companies: ['Google','Amazon'] },
  { id: 'potd-28', title: 'Search in Rotated Sorted Array', difficulty: 'Medium', pattern: 'Binary Search', link: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', companies: ['Facebook','Amazon','Microsoft'] },
  { id: 'potd-29', title: 'Decode Ways', difficulty: 'Medium', pattern: 'Dynamic Programming', link: 'https://leetcode.com/problems/decode-ways/', companies: ['Meta','Amazon'] },
  { id: 'potd-30', title: 'Rotate Image', difficulty: 'Medium', pattern: 'Matrix', link: 'https://leetcode.com/problems/rotate-image/', companies: ['Amazon','Microsoft','Apple'] },
];

export function getTodayPOTD(now = new Date()) {
  const dayOfYear = getLocalDayOfYear(now);
  return POTD_POOL[dayOfYear % POTD_POOL.length];
}
export { POTD_POOL };

export const BADGES = [
  { id: 'first_blood', icon: '🔰', name: 'First Blood', desc: 'Solve your first problem', color: '#06b6d4' },
  { id: 'on_fire', icon: '🔥', name: 'On Fire', desc: 'Reach a 7-day streak', color: '#f97316' },
  { id: 'scholar', icon: '📚', name: 'Scholar', desc: 'Complete 10 modules', color: '#8b5cf6' },
  { id: 'pattern_hunter', icon: '🧩', name: 'Pattern Hunter', desc: 'Mark 20 patterns done', color: '#ec4899' },
  { id: 'centurion', icon: '💯', name: 'Centurion', desc: 'Solve 100 problems', color: '#eab308' },
  { id: 'diamond', icon: '💎', name: 'DSA Diamond', desc: 'Complete all modules', color: '#22d3ee' },
  { id: 'potd_week', icon: '📅', name: 'Consistent', desc: 'Solve POTD 7 days in a row', color: '#10b981' },
  { id: 'faang_ready', icon: '🚀', name: 'FAANG Ready', desc: 'Complete 30 modules & 50 problems', color: '#a78bfa' },
  { id: 'streak_30', icon: '🏆', name: 'Legend', desc: 'Achieve a 30-day streak', color: '#fbbf24' },
  { id: 'night_owl', icon: '🦉', name: 'Night Owl', desc: 'Use the AI after 10 PM', color: '#6366f1' },
];

export function computeBadges(appState) {
  const earned = new Set(appState.earnedBadges || []);
  const newEarned = [];
  const problemsSolved = Object.values(appState.patternProgress || {})
    .reduce((t, p) => t + (p.done?.length || 0), 0);
  const modulesComplete = (appState.completedLessons || []).length;
  const streak = appState.dayStreak || 0;
  const potdStreak = appState.potdStreak || 0;

  if (problemsSolved >= 1 && !earned.has('first_blood')) newEarned.push('first_blood');
  if (streak >= 7 && !earned.has('on_fire')) newEarned.push('on_fire');
  if (modulesComplete >= 10 && !earned.has('scholar')) newEarned.push('scholar');
  if (problemsSolved >= 20 && !earned.has('pattern_hunter')) newEarned.push('pattern_hunter');
  if (problemsSolved >= 100 && !earned.has('centurion')) newEarned.push('centurion');
  if (modulesComplete >= (curriculum?.length || 42) && !earned.has('diamond')) newEarned.push('diamond');
  if (potdStreak >= 7 && !earned.has('potd_week')) newEarned.push('potd_week');
  if (modulesComplete >= 30 && problemsSolved >= 50 && !earned.has('faang_ready')) newEarned.push('faang_ready');
  if (streak >= 30 && !earned.has('streak_30')) newEarned.push('streak_30');
  if (new Date().getHours() >= 22 && !earned.has('night_owl')) newEarned.push('night_owl');

  return newEarned;
}

const VALID_LESSON_IDS = new Set(curriculum.map(c => c.id));

function createEmptyAppState() {
  return {
    schemaVersion: 2,
    completedLessons: [],
    solvedProblems: {},
    bookmarkedProblems: {},
    patternProgress: {},
    patternNotes: {},
    quizHighScore: 0,
    selectedLanguage: 'javascript',
    activeDifficulty: 'all',
    activeLessonId: 'language-syntax',
    dayStreak: 1,
    bestStreak: 1,
    daysAwayOnReturn: 0,
    lastActiveDate: todayStr(),
    interviewDate: null,
    dailyMinutes: 60,
    targetCompanies: [],
    placementResult: null,
    placementDismissed: false,
    hintsUsed: {},
    dailyMissionDone: {},
    approachNotes: {},
    solveTimes: {},
    mockRoundsCompleted: 0,
    revisionQueue: [],
    mistakeJournal: [],
    notes: {},
    potdSolved: {},
    potdStreak: 0,
    potdLastDate: null,
    earnedBadges: [],
    newBadges: [],
    leaderboardName: '',
    avatarAccent: 'amber',
    notifEnabled: false,
    weeklyScores: {},
  };
}

export function sanitizeAndRefreshState(raw) {
  const base = createEmptyAppState();
  if (!raw || typeof raw !== 'object') return base;

  const merged = {
    ...base,
    ...raw,
    schemaVersion: 2,
    completedLessons: Array.isArray(raw.completedLessons)
      ? raw.completedLessons.filter(id => VALID_LESSON_IDS.has(id))
      : [],
    activeLessonId: VALID_LESSON_IDS.has(raw.activeLessonId) ? raw.activeLessonId : 'language-syntax',
    hintsUsed: raw.hintsUsed && typeof raw.hintsUsed === 'object' ? raw.hintsUsed : {},
    dailyMissionDone: raw.dailyMissionDone && typeof raw.dailyMissionDone === 'object' ? raw.dailyMissionDone : {},
    approachNotes: raw.approachNotes && typeof raw.approachNotes === 'object' ? raw.approachNotes : {},
    solveTimes: raw.solveTimes && typeof raw.solveTimes === 'object' ? raw.solveTimes : {},
    mockRoundsCompleted: Number(raw.mockRoundsCompleted) || 0,
    revisionQueue: Array.isArray(raw.revisionQueue) ? raw.revisionQueue : [],
    mistakeJournal: Array.isArray(raw.mistakeJournal) ? raw.mistakeJournal : [],
    targetCompanies: Array.isArray(raw.targetCompanies) ? raw.targetCompanies : [],
    dailyMinutes: Number.isFinite(raw.dailyMinutes) && raw.dailyMinutes > 0 ? raw.dailyMinutes : 60,
    bestStreak: Math.max(Number(raw.bestStreak) || 1, Number(raw.dayStreak) || 1),
  };

  const today = todayStr();
  const lastActive = merged.lastActiveDate || null;
  if (lastActive !== today) {
    merged.daysAwayOnReturn = lastActive ? daysSinceDateKey(lastActive) : 0;
    merged.dayStreak = computeStreak(lastActive, merged.dayStreak || 0);
    merged.bestStreak = Math.max(merged.bestStreak || 1, merged.dayStreak || 1);
    merged.lastActiveDate = today;
    const newlyEarned = computeBadges(merged);
    if (newlyEarned.length > 0) {
      merged.earnedBadges = Array.from(new Set([...(merged.earnedBadges || []), ...newlyEarned]));
      merged.newBadges = newlyEarned;
    }
  }
  return merged;
}

function loadScopedAppState(uid) {
  if (!uid) return createEmptyAppState();
  const parsed = readScopedJson(STORAGE_KEYS.APP_STATE, uid, null);
  return sanitizeAndRefreshState(parsed);
}

export function AppProvider({ children }) {
  const { user } = useAuth();
  const currentUid = user?.uid || null;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appState, setAppState] = useState(() => createEmptyAppState());
  // Tracks which UID has completed cloud hydration so we NEVER push stale
  // state from a previous user into a newly signed-in user's Firestore doc.
  const [hydratedUid, setHydratedUid] = useState(null);
  const activeUidRef = useRef(currentUid);

  // On UID change (login, logout, account switch): reset/load UID-scoped state FIRST,
  // hydrate from Firestore with stale-request cancellation, and only then enable sync.
  useEffect(() => {
    activeUidRef.current = currentUid;
    let cancelled = false;

    if (!currentUid) {
      const resetId = setTimeout(() => {
        if (cancelled) return;
        setHydratedUid(null);
        setAppState(createEmptyAppState());
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(resetId);
      };
    }

    // Immediately switch React state to THIS user's isolated local cache (never previous user's state).
    const localUserState = loadScopedAppState(currentUid);

    (async () => {
      if (!cancelled && activeUidRef.current === currentUid) {
        setHydratedUid(null);
        setAppState(localUserState);
      }
      const cloudData = await loadProgressFromCloud(currentUid);
      if (cancelled || activeUidRef.current !== currentUid) return;

      if (cloudData) {
        // Hydrate strictly from cloudData merged only with THIS user's own scoped cache.
        const cloudSanitized = sanitizeAndRefreshState({
          ...localUserState,
          completedLessons: Array.from(new Set([
            ...(localUserState.completedLessons || []),
            ...(cloudData.completedLessons || []),
          ])),
          earnedBadges: Array.from(new Set([
            ...(localUserState.earnedBadges || []),
            ...(cloudData.earnedBadges || []),
          ])),
          solvedProblems: { ...(localUserState.solvedProblems || {}), ...(cloudData.solvedProblems || {}) },
          bookmarkedProblems: { ...(localUserState.bookmarkedProblems || {}), ...(cloudData.bookmarkedProblems || {}) },
          patternProgress: { ...(localUserState.patternProgress || {}), ...(cloudData.patternProgress || {}) },
          patternNotes: { ...(localUserState.patternNotes || {}), ...(cloudData.patternNotes || {}) },
          notes: { ...(localUserState.notes || {}), ...(cloudData.notes || {}) },
          potdSolved: { ...(localUserState.potdSolved || {}), ...(cloudData.potdSolved || {}) },
          weeklyScores: { ...(localUserState.weeklyScores || {}), ...(cloudData.weeklyScores || {}) },
          quizHighScore: Math.max(localUserState.quizHighScore || 0, cloudData.quizHighScore || 0),
          selectedLanguage: cloudData.selectedLanguage || localUserState.selectedLanguage || 'javascript',
          activeDifficulty: cloudData.activeDifficulty || localUserState.activeDifficulty || 'all',
          activeLessonId: VALID_LESSON_IDS.has(cloudData.activeLessonId)
            ? cloudData.activeLessonId
            : localUserState.activeLessonId,
          dayStreak: Math.max(localUserState.dayStreak || 1, cloudData.dayStreak || 1),
          lastActiveDate: cloudData.lastActiveDate || localUserState.lastActiveDate,
          potdStreak: Math.max(localUserState.potdStreak || 0, cloudData.potdStreak || 0),
          potdLastDate: cloudData.potdLastDate || localUserState.potdLastDate,
          interviewDate: cloudData.interviewDate || localUserState.interviewDate,
          leaderboardName: cloudData.leaderboardName || localUserState.leaderboardName || '',
          avatarAccent: cloudData.avatarAccent || localUserState.avatarAccent || 'amber',
          notifEnabled: Boolean(cloudData.notifEnabled || localUserState.notifEnabled),
          placementResult: cloudData.placementResult || localUserState.placementResult || null,
          placementDismissed: Boolean(cloudData.placementDismissed || localUserState.placementDismissed),
          hintsUsed: { ...(localUserState.hintsUsed || {}), ...(cloudData.hintsUsed || {}) },
          dailyMissionDone: { ...(localUserState.dailyMissionDone || {}), ...(cloudData.dailyMissionDone || {}) },
          approachNotes: { ...(localUserState.approachNotes || {}), ...(cloudData.approachNotes || {}) },
          solveTimes: { ...(localUserState.solveTimes || {}), ...(cloudData.solveTimes || {}) },
          mockRoundsCompleted: Math.max(Number(localUserState.mockRoundsCompleted) || 0, Number(cloudData.mockRoundsCompleted) || 0),
          revisionQueue: cloudData.revisionQueue?.length ? cloudData.revisionQueue : (localUserState.revisionQueue || []),
          mistakeJournal: cloudData.mistakeJournal?.length ? cloudData.mistakeJournal : (localUserState.mistakeJournal || []),
          dailyMinutes: cloudData.dailyMinutes || localUserState.dailyMinutes || 60,
          targetCompanies: cloudData.targetCompanies?.length ? cloudData.targetCompanies : (localUserState.targetCompanies || []),
        });
        setAppState(cloudSanitized);
        writeScopedJson(STORAGE_KEYS.APP_STATE, currentUid, cloudSanitized);
      }

      setHydratedUid(currentUid);
    })();

    return () => { cancelled = true; };
  }, [currentUid]);

  // Persist locally immediately, and debounce Firestore cloud sync (2s) to protect daily write quotas.
  const pendingCloudSyncRef = useRef(null);
  const latestStateRef = useRef(appState);

  useEffect(() => {
    latestStateRef.current = appState;
  }, [appState]);

  useEffect(() => {
    if (!currentUid || hydratedUid !== currentUid) return;
    writeScopedJson(STORAGE_KEYS.APP_STATE, currentUid, appState);

    if (pendingCloudSyncRef.current) {
      clearTimeout(pendingCloudSyncRef.current);
    }
    const syncUid = currentUid;
    pendingCloudSyncRef.current = setTimeout(() => {
      pendingCloudSyncRef.current = null;
      if (activeUidRef.current === syncUid) {
        syncProgressToCloud(syncUid, latestStateRef.current);
      }
    }, 2000);

    return () => {
      if (pendingCloudSyncRef.current) {
        clearTimeout(pendingCloudSyncRef.current);
        pendingCloudSyncRef.current = null;
      }
    };
  }, [appState, currentUid, hydratedUid]);

  // Flush pending cloud sync when tab hides or page closes (same UID only).
  useEffect(() => {
    if (!currentUid || hydratedUid !== currentUid) return;
    const flushIfPending = () => {
      if (pendingCloudSyncRef.current && activeUidRef.current === currentUid) {
        clearTimeout(pendingCloudSyncRef.current);
        pendingCloudSyncRef.current = null;
        syncProgressToCloud(currentUid, latestStateRef.current);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushIfPending();
    };
    window.addEventListener('pagehide', flushIfPending);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushIfPending);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [currentUid, hydratedUid]);

  const checkAndAwardBadges = (state) => {
    const newlyEarned = computeBadges(state);
    if (newlyEarned.length > 0) {
      return {
        ...state,
        earnedBadges: Array.from(new Set([...(state.earnedBadges || []), ...newlyEarned])),
        newBadges: newlyEarned,
      };
    }
    return state;
  };

  const checkNightOwlBadge = () => {
    if (new Date().getHours() >= 22) {
      setAppState(prev => {
        const earned = new Set(prev.earnedBadges || []);
        if (!earned.has('night_owl')) {
          return {
            ...prev,
            earnedBadges: [...(prev.earnedBadges || []), 'night_owl'],
            newBadges: ['night_owl'],
          };
        }
        return prev;
      });
    }
  };

  const updateAppState = (updates) => {
    setAppState(prev => ({ ...prev, ...updates }));
  };

  const clearNewBadges = () => {
    setAppState(prev => ({ ...prev, newBadges: [] }));
  };

  const markLessonCompleted = (id) => {
    setAppState(prev => {
      if (prev.completedLessons.includes(id)) return prev;
      const wk = getWeekKey();
      const currentWeek = prev.weeklyScores?.[wk] || { problems: 0, modules: 0, streak: 0 };
      const nextWeekly = {
        ...prev.weeklyScores,
        [wk]: {
          ...currentWeek,
          modules: currentWeek.modules + 1,
          streak: Math.max(currentWeek.streak, prev.dayStreak || 0),
        },
      };
      return checkAndAwardBadges({
        ...prev,
        completedLessons: [...prev.completedLessons, id],
        weeklyScores: nextWeekly,
      });
    });
  };

  const togglePatternProblem = (patternId, problemIdx) => {
    setAppState(prev => {
      const pp = prev.patternProgress || {};
      const current = pp[patternId]?.done || [];
      const isDone = current.includes(problemIdx);
      const nextDone = isDone
        ? current.filter(i => i !== problemIdx)
        : [...current, problemIdx];

      const wk = getWeekKey();
      const currentWeek = prev.weeklyScores?.[wk] || { problems: 0, modules: 0, streak: 0 };
      const diff = isDone ? -1 : 1;
      const nextWeekly = {
        ...prev.weeklyScores,
        [wk]: {
          ...currentWeek,
          problems: Math.max(0, currentWeek.problems + diff),
          streak: Math.max(currentWeek.streak, prev.dayStreak || 0),
        },
      };

      return checkAndAwardBadges({
        ...prev,
        patternProgress: {
          ...pp,
          [patternId]: { done: nextDone },
        },
        weeklyScores: nextWeekly,
      });
    });
  };

  const savePatternNote = (key, text) => {
    setAppState(prev => ({
      ...prev,
      patternNotes: { ...(prev.patternNotes || {}), [key]: text },
    }));
  };

  const toggleBookmark = (problemId) => {
    setAppState(prev => {
      const bm = { ...(prev.bookmarkedProblems || {}) };
      if (bm[problemId]) delete bm[problemId];
      else bm[problemId] = true;
      return { ...prev, bookmarkedProblems: bm };
    });
  };

  const saveNote = (lessonId, text) => {
    setAppState(prev => ({
      ...prev,
      notes: { ...(prev.notes || {}), [lessonId]: text },
    }));
  };

  const setInterviewDate = (dateStr) => {
    updateAppState({ interviewDate: dateStr });
  };

  const recordHintUsed = (problemId, stepNumber, category = 'approach') => {
    if (!problemId) return;
    setAppState(prev => {
      const existing = prev.hintsUsed?.[problemId] || { maxStep: 0 };
      const nextMax = Math.max(existing.maxStep || 0, Number(stepNumber) || 0);
      return {
        ...prev,
        hintsUsed: {
          ...(prev.hintsUsed || {}),
          [problemId]: {
            maxStep: nextMax,
            category,
            lastAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const toggleDailyMissionProblem = (problemId, dateKey = todayStr()) => {
    setAppState(prev => {
      const current = prev.dailyMissionDone?.[dateKey] || { concept: false, problems: [], revision: false };
      const list = Array.isArray(current.problems) ? current.problems : [];
      const nextProblems = list.includes(problemId)
        ? list.filter(id => id !== problemId)
        : [...list, problemId];
      return {
        ...prev,
        dailyMissionDone: {
          ...(prev.dailyMissionDone || {}),
          [dateKey]: { ...current, problems: nextProblems },
        },
      };
    });
  };

  const toggleDailyMissionSlot = (slot, dateKey = todayStr()) => {
    if (slot !== 'concept' && slot !== 'revision') return;
    setAppState(prev => {
      const current = prev.dailyMissionDone?.[dateKey] || { concept: false, problems: [], revision: false };
      return {
        ...prev,
        dailyMissionDone: {
          ...(prev.dailyMissionDone || {}),
          [dateKey]: { ...current, [slot]: !current[slot] },
        },
      };
    });
  };

  const savePlacementResult = (result) => {
    setAppState(prev => ({
      ...prev,
      placementResult: { ...result, completedAt: new Date().toISOString() },
      placementDismissed: true,
      activeLessonId: result?.startLessonId && VALID_LESSON_IDS.has(result.startLessonId)
        ? result.startLessonId
        : prev.activeLessonId,
      dailyMinutes: result?.recommendedMinutes || prev.dailyMinutes || 60,
    }));
  };

  const saveApproachNote = (problemId, text) => {
    if (!problemId) return;
    setAppState(prev => ({
      ...prev,
      approachNotes: { ...(prev.approachNotes || {}), [problemId]: text },
    }));
  };

  const upsertRevisionItem = ({ id, title, type = 'problem', pattern = '' }) => {
    if (!id || !title) return;
    setAppState(prev => {
      const queue = Array.isArray(prev.revisionQueue) ? prev.revisionQueue : [];
      if (queue.some(item => item.id === id)) return prev;
      return {
        ...prev,
        revisionQueue: [createRevisionItem({ id, title, type, pattern, nowKey: todayStr() }), ...queue],
      };
    });
  };

  const rateRevisionItem = (itemId, rating) => {
    const today = todayStr();
    setAppState(prev => {
      const queue = Array.isArray(prev.revisionQueue) ? prev.revisionQueue : [];
      return {
        ...prev,
        revisionQueue: queue.map(item =>
          item.id === itemId ? scheduleNextRevision(item, rating, today) : item
        ),
      };
    });
  };

  const addMistakeEntry = ({ title, tag, note }) => {
    if (!title || !note) return;
    const entry = {
      id: `m-${Date.now()}`,
      title,
      tag: tag || 'Edge Case',
      note,
      dateKey: todayStr(),
      reviewed: false,
    };
    setAppState(prev => ({
      ...prev,
      mistakeJournal: [entry, ...(Array.isArray(prev.mistakeJournal) ? prev.mistakeJournal : [])].slice(0, 200),
    }));
  };

  const deleteMistakeEntry = (id) => {
    setAppState(prev => ({
      ...prev,
      mistakeJournal: (prev.mistakeJournal || []).filter(m => m.id !== id),
    }));
  };

  const toggleMistakeReviewed = (id) => {
    setAppState(prev => ({
      ...prev,
      mistakeJournal: (prev.mistakeJournal || []).map(m =>
        m.id === id ? { ...m, reviewed: !m.reviewed } : m
      ),
    }));
  };

  const recordSolveTime = (problemId, seconds) => {
    const cleanSec = Math.max(1, Math.round(Number(seconds) || 0));
    if (!problemId || !Number.isFinite(cleanSec)) return;
    setAppState(prev => {
      const existing = Number(prev.solveTimes?.[problemId]) || Infinity;
      if (cleanSec >= existing) return prev;
      return {
        ...prev,
        solveTimes: { ...(prev.solveTimes || {}), [problemId]: cleanSec },
      };
    });
  };

  const interviewDaysLeft = daysUntilDateKey(appState.interviewDate);

  const markPOTDSolved = (potdId) => {
    const today = todayStr();
    const yesterday = yesterdayStr();
    setAppState(prev => {
      if (prev.potdSolved?.[today] === potdId) return prev;
      const lastPotd = prev.potdLastDate;
      const newStreak = lastPotd === yesterday ? (prev.potdStreak || 0) + 1
        : lastPotd === today ? (prev.potdStreak || 1)
        : 1;

      const wk = getWeekKey();
      const currentWeek = prev.weeklyScores?.[wk] || { problems: 0, modules: 0, streak: 0 };
      const nextWeekly = {
        ...prev.weeklyScores,
        [wk]: {
          ...currentWeek,
          problems: currentWeek.problems + 1,
          streak: Math.max(currentWeek.streak, prev.dayStreak || 0),
        },
      };

      return checkAndAwardBadges({
        ...prev,
        potdSolved: { ...(prev.potdSolved || {}), [today]: potdId },
        potdStreak: newStreak,
        potdLastDate: today,
        weeklyScores: nextWeekly,
      });
    });
  };

  const resetProgress = () => {
    if (window.confirm('Reset all learning progress? (Account stays active)')) {
      updateAppState({
        completedLessons: [],
        quizHighScore: 0,
        patternProgress: {},
        bookmarkedProblems: {},
        notes: {},
        patternNotes: {},
        potdSolved: {},
        potdStreak: 0,
        potdLastDate: null,
        earnedBadges: [],
        newBadges: [],
        weeklyScores: {},
      });
    }
  };

  return (
    <AppContext.Provider value={{
      appState,
      updateAppState,
      markLessonCompleted,
      togglePatternProblem,
      savePatternNote,
      toggleBookmark,
      saveNote,
      setInterviewDate,
      interviewDaysLeft,
      markPOTDSolved,
      clearNewBadges,
      resetProgress,
      recordHintUsed,
      toggleDailyMissionProblem,
      toggleDailyMissionSlot,
      savePlacementResult,
      saveApproachNote,
      upsertRevisionItem,
      rateRevisionItem,
      addMistakeEntry,
      deleteMistakeEntry,
      toggleMistakeReviewed,
      recordSolveTime,
      mobileMenuOpen,
      setMobileMenuOpen,
      checkNightOwlBadge,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
