// Pure, deterministic helpers for Phase 1: Daily Mission & Optional 10-Minute Placement Test.
import { getLocalDayOfYear } from './dates.js';
import { PROBLEM_HINTS } from './hints.js';

export function buildDailyMission({
  completedLessons = [],
  curriculum = [],
  hintsList = PROBLEM_HINTS,
  now = new Date(),
  problemCount = 3,
} = {}) {
  const doneSet = new Set(Array.isArray(completedLessons) ? completedLessons : []);
  const safeCurriculum = Array.isArray(curriculum) ? curriculum : [];
  const safeHints = Array.isArray(hintsList) && hintsList.length > 0 ? hintsList : PROBLEM_HINTS;

  // 1. Concept: first unfinished lesson (or first lesson if everything is finished)
  const concept =
    safeCurriculum.find((l) => l && !doneSet.has(l.id) && l.type !== 'quiz') ||
    safeCurriculum.find((l) => l && !doneSet.has(l.id)) ||
    safeCurriculum[0] ||
    null;

  // 2. Problems: deterministic daily slice of 2-3 hinted problems (no duplicates)
  const count = Math.max(2, Math.min(3, Number(problemCount) || 3, safeHints.length));
  const day = getLocalDayOfYear(now);
  const step = Math.max(1, Math.floor(safeHints.length / 7));
  const problems = [];
  const usedIds = new Set();
  for (let i = 0; i < safeHints.length && problems.length < count; i += 1) {
    const idx = (day * 2 + i * step) % safeHints.length;
    const item = safeHints[idx];
    if (item && !usedIds.has(item.id)) {
      usedIds.add(item.id);
      problems.push(item);
    }
  }

  // 3. Revision: prefer a previously completed lesson rotated by day, else a classic Easy problem
  const completedLessonsList = safeCurriculum.filter((l) => l && doneSet.has(l.id) && l.type !== 'quiz');
  let revision;
  if (completedLessonsList.length > 0) {
    const revLesson = completedLessonsList[day % completedLessonsList.length];
    revision = {
      type: 'lesson',
      id: revLesson.id,
      title: revLesson.title,
      meta: `${revLesson.difficulty || 'Core'} • Quick recap`,
    };
  } else {
    const revProblem =
      safeHints.find((h) => h.difficulty === 'Easy' && !usedIds.has(h.id)) ||
      safeHints[day % safeHints.length];
    revision = {
      type: 'problem',
      id: revProblem.id,
      title: revProblem.title,
      meta: `${revProblem.pattern} • Recall pattern`,
      link: revProblem.link,
    };
  }

  return { concept, problems, revision };
}

export const PLACEMENT_QUESTIONS = Object.freeze([
  {
    id: 'p-1',
    phase: 0,
    prompt: 'What does a base case do in a recursive function?',
    options: [
      'Makes the function run in O(1) space',
      'Stops recursion so it does not overflow the call stack',
      'Converts a loop into a hash map',
      'Sorts the input before looping',
    ],
    answerIdx: 1,
  },
  {
    id: 'p-2',
    phase: 1,
    prompt: 'Which time complexity describes Binary Search on a sorted array of N elements?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    answerIdx: 1,
  },
  {
    id: 'p-3',
    phase: 1,
    prompt: 'Why does a loop inside a loop from 0 to N usually run in O(N²)?',
    options: [
      'It allocates N² arrays',
      'For each of N outer iterations, the inner loop runs N times',
      'Recursion doubles every step',
      'Sorting always takes O(N²)',
    ],
    answerIdx: 1,
  },
  {
    id: 'p-4',
    phase: 2,
    prompt: 'Which data structure best checks whether parentheses like "{[()]}" are balanced?',
    options: ['Queue (FIFO)', 'Stack (LIFO)', 'Min-Heap', 'Trie'],
    answerIdx: 1,
  },
  {
    id: 'p-5',
    phase: 2,
    prompt: 'How do you find a cycle in a linked list using O(1) extra memory?',
    options: [
      'Store visited nodes in a HashSet',
      'Reverse the list twice',
      'Fast and slow pointers moving at 2x and 1x speed',
      'Run Binary Search on the head node',
    ],
    answerIdx: 2,
  },
  {
    id: 'p-6',
    phase: 3,
    prompt: 'Which traversal yields a Binary Search Tree\'s values in sorted ascending order?',
    options: ['Preorder', 'Inorder', 'Postorder', 'Level-order BFS'],
    answerIdx: 1,
  },
  {
    id: 'p-7',
    phase: 3,
    prompt: 'To find the shortest path in an unweighted grid or graph, which algorithm fits best?',
    options: ['DFS', 'BFS', 'Kruskal MST', 'Union-Find'],
    answerIdx: 1,
  },
  {
    id: 'p-8',
    phase: 4,
    prompt: 'When does Dynamic Programming beat a plain Greedy approach (like Coin Change with arbitrary coins)?',
    options: [
      'When input is always sorted',
      'When local best choices fail to guarantee the global optimum and subproblems overlap',
      'When you want O(1) time complexity',
      'Whenever the array has negative numbers',
    ],
    answerIdx: 1,
  },
]);

export function evaluatePlacement(answers = {}) {
  let score = 0;
  for (const q of PLACEMENT_QUESTIONS) {
    if (answers[q.id] === q.answerIdx) score += 1;
  }
  const total = PLACEMENT_QUESTIONS.length;

  if (score <= 2) {
    return {
      score,
      total,
      level: 'Foundations',
      startLessonId: 'language-syntax',
      recommendedMinutes: 45,
      summary: 'Start cleanly from Phase 0 so loops, recursion, and Big-O click before tackling interview patterns.',
    };
  }
  if (score <= 4) {
    return {
      score,
      total,
      level: 'Core Builder',
      startLessonId: 'arrays',
      recommendedMinutes: 60,
      summary: 'Your fundamentals are solid. Jump straight into Arrays, Strings, Searching, and linear structures.',
    };
  }
  if (score <= 6) {
    return {
      score,
      total,
      level: 'Pattern Spotter',
      startLessonId: 'trees-bst',
      recommendedMinutes: 75,
      summary: 'You know linear structures well. Begin at Trees & Graphs and sharpen timed pattern practice.',
    };
  }
  return {
    score,
    total,
    level: 'Interview Ready Track',
    startLessonId: 'dynamic-programming',
    recommendedMinutes: 90,
    summary: 'Strong diagnostic score! Start at Dynamic Programming & advanced graphs, plus Arena timed drills.',
  };
}
