import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { readScopedString, writeScopedString } from '../../services/storage.js';

const SPEEDRUN_KEY = 'dsaflow_speedrun_best';

const QUESTION_BANK = [
  {
    id: 'sw-1',
    prompt: 'Find the length of the longest substring without repeating characters.',
    xray: ['longest substring', 'without repeating'],
    answer: 'Sliding Window',
    options: ['Sliding Window', 'Binary Search', 'Backtracking', 'Union-Find'],
    why: 'Contiguous subarray/substring + dynamic constraint ("no repeats") is the textbook Sliding Window signature.',
  },
  {
    id: 'bs-1',
    prompt: 'Find the minimum ship capacity required to deliver all packages within D days.',
    xray: ['minimum', 'capacity', 'within D days'],
    answer: 'Binary Search on Answer',
    options: ['Greedy', 'Binary Search on Answer', 'Monotonic Stack', 'BFS'],
    why: 'When feasibility is monotonic ("if capacity X works, X+1 also works"), binary search the answer space.',
  },
  {
    id: 'ms-1',
    prompt: 'For every day in temperatures[], return how many days until a warmer temperature occurs.',
    xray: ['how many days until', 'warmer'],
    answer: 'Monotonic Stack',
    options: ['Heap / Priority Queue', 'Monotonic Stack', 'Two Pointers', 'DP'],
    why: '"Next greater element" queries run in O(N) using a decreasing Monotonic Stack.',
  },
  {
    id: 'fs-1',
    prompt: 'Given the head of a linked list, determine if it contains a cycle using O(1) extra space.',
    xray: ['linked list', 'cycle', 'O(1) extra space'],
    answer: 'Fast & Slow Pointers',
    options: ['Hash Set', 'Fast & Slow Pointers', 'Topological Sort', 'Sliding Window'],
    why: 'Floyd\'s tortoise & hare detects cycles in linked lists in O(N) time and O(1) memory.',
  },
  {
    id: 'ts-1',
    prompt: 'Given courses and prerequisite pairs, decide whether you can finish all courses.',
    xray: ['prerequisite pairs', 'finish all courses'],
    answer: 'Topological Sort',
    options: ['Dijkstra', 'Union-Find', 'Topological Sort', 'Prefix Sum'],
    why: 'Ordering dependencies and detecting cycles in a directed graph maps straight to Kahn\'s Topological Sort.',
  },
  {
    id: 'ps-1',
    prompt: 'Count the total number of continuous subarrays whose sum equals K (with negative numbers allowed).',
    xray: ['continuous subarrays', 'sum equals K', 'negative numbers'],
    answer: 'Prefix Sum + HashMap',
    options: ['Sliding Window', 'Prefix Sum + HashMap', 'Binary Search', 'Greedy'],
    why: 'Negative numbers break monotonic window shrinking, so use running Prefix Sum counts in a HashMap.',
  },
  {
    id: 'hp-1',
    prompt: 'Merge K sorted linked lists into a single sorted linked list efficiently.',
    xray: ['Merge K', 'sorted'],
    answer: 'Heap / Priority Queue',
    options: ['Heap / Priority Queue', 'Sliding Window', 'BFS', 'Backtracking'],
    why: 'Repeatedly extracting the smallest head among K lists takes O(N log K) with a Min-Heap.',
  },
  {
    id: 'dp-1',
    prompt: 'Given coin denominations and a target amount, compute the fewest coins needed to make that amount.',
    xray: ['fewest coins', 'target amount'],
    answer: 'Dynamic Programming',
    options: ['Greedy', 'Dynamic Programming', 'Two Pointers', 'Trie'],
    why: 'Arbitrary denominations break Greedy — overlapping subproblems require DP (Unbounded Knapsack).',
  },
  {
    id: 'uf-1',
    prompt: 'Repeatedly connect pairs of computers and check how many disconnected network components remain.',
    xray: ['connect pairs', 'disconnected', 'components'],
    answer: 'Union-Find',
    options: ['Monotonic Stack', 'Union-Find', 'Prefix Sum', 'Sliding Window'],
    why: 'Dynamic connectivity queries run in near-O(1) amortized time with Disjoint Set Union (Union-Find).',
  },
  {
    id: 'tp-1',
    prompt: 'Given vertical lines on an x-axis, find two lines that hold the most water.',
    xray: ['two lines', 'most water'],
    answer: 'Two Pointers',
    options: ['Two Pointers', 'Topological Sort', 'BFS', 'Trie'],
    why: 'Start at both ends and move the shorter boundary inward to maximize area in O(N).',
  },
  {
    id: 'bfs-1',
    prompt: 'In a grid of fresh and rotten oranges, find the minimum minutes until no fresh orange remains.',
    xray: ['grid', 'minimum minutes', 'until no fresh'],
    answer: 'Multi-Source BFS',
    options: ['DFS', 'Multi-Source BFS', 'Binary Search', 'Greedy'],
    why: 'Simultaneous level-by-level spreading in an unweighted grid is classic Multi-Source BFS.',
  },
  {
    id: 'bt-1',
    prompt: 'Generate every valid combination of N pairs of balanced parentheses.',
    xray: ['Generate every', 'valid combination'],
    answer: 'Backtracking',
    options: ['Backtracking', 'Heap / Priority Queue', 'Prefix Sum', 'Union-Find'],
    why: 'Enumerating all valid decision paths with pruning screams Backtracking.',
  },
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderXRayPrompt(prompt, keywords, xrayOn) {
  if (!xrayOn || !keywords?.length) return prompt;
  const escaped = keywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = prompt.split(re);
  return parts.map((part, idx) => {
    const isHit = keywords.some((k) => k.toLowerCase() === part.toLowerCase());
    return isHit ? (
      <mark key={idx} className="xray-keyword">{part}</mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    );
  });
}

export default function PatternSpeedrun() {
  const { user } = useAuth();
  const uid = user?.uid || null;
  const [phase, setPhase] = useState('idle'); // idle | playing | done
  const [deck, setDeck] = useState(() => QUESTION_BANK.slice(0, 10));
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [xrayOn, setXrayOn] = useState(true);
  const [feedback, setFeedback] = useState(null); // { picked, isCorrect }
  const [copied, setCopied] = useState(false);
  const [bestScore, setBestScore] = useState(() => {
    const raw = readScopedString(SPEEDRUN_KEY, uid, '0');
    return Number.parseInt(raw, 10) || 0;
  });
  const advanceRef = useRef(null);

  useEffect(() => {
    return () => {
      if (advanceRef.current) clearTimeout(advanceRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done' && score > bestScore) {
      const id = setTimeout(() => {
        setBestScore(score);
        writeScopedString(SPEEDRUN_KEY, uid, String(score));
      }, 0);
      return () => clearTimeout(id);
    }
  }, [phase, score, bestScore, uid]);

  const current = deck[index];
  const shuffledOptions = useMemo(() => (current ? shuffle(current.options) : []), [current]);

  const startRun = () => {
    if (advanceRef.current) clearTimeout(advanceRef.current);
    setDeck(shuffle(QUESTION_BANK).slice(0, 10));
    setIndex(0);
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setCorrectCount(0);
    setFeedback(null);
    setCopied(false);
    setPhase('playing');
  };

  const handlePick = (option) => {
    if (phase !== 'playing' || feedback || !current) return;
    const isCorrect = option === current.answer;
    setFeedback({ picked: option, isCorrect });

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 100 + Math.min(nextCombo - 1, 5) * 25);
    } else {
      setCombo(0);
    }

    advanceRef.current = setTimeout(() => {
      setFeedback(null);
      if (index + 1 >= deck.length) {
        setPhase('done');
      } else {
        setIndex((i) => i + 1);
      }
    }, isCorrect ? 750 : 1450);
  };

  const handleShare = () => {
    const used = 60 - timeLeft;
    const msg = `⚡ I spotted ${correctCount}/${deck.length} FAANG coding patterns in ${used}s on dsaflow.app Pattern Speedrun (Score: ${score})!\n\nTry beating me → https://dsaflow.app/speedrun`;
    navigator.clipboard.writeText(msg).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="speedrun-page">
      <div className="speedrun-hero">
        <div className="speedrun-hero-meta">
          <span className="hero-badge">
            <span className="hero-status-dot" />
            Pattern Speedrun
          </span>
          <button
            type="button"
            className={`xray-toggle-btn${xrayOn ? ' is-on' : ''}`}
            onClick={() => setXrayOn((v) => !v)}
          >
            <span className="xray-dot" />
            X-Ray Keywords: {xrayOn ? 'ON' : 'OFF'}
          </button>
        </div>
        <h1>Spot the pattern in <span className="hero-gradient-animated">60 seconds.</span></h1>
        <p>Don&apos;t memorize 500 problems. Train your eyes to spot the exact trigger phrase in seconds — toggle <strong>X-Ray Mode</strong> to highlight clues while you learn.</p>
      </div>

      {phase === 'idle' && (
        <div className="speedrun-stage card">
          <div className="speedrun-idle-stats">
            <div>
              <strong>10</strong>
              <span>Rounds</span>
            </div>
            <div>
              <strong>60s</strong>
              <span>Clock</span>
            </div>
            <div>
              <strong>{bestScore}</strong>
              <span>Your Best</span>
            </div>
          </div>
          <p className="speedrun-idle-tip">
            Streak combos add <strong>+25 bonus pts</strong> per consecutive hit. Turn <strong>X-Ray OFF</strong> for real interview pressure.
          </p>
          <button type="button" className="btn btn-primary speedrun-start-btn" onClick={startRun}>
            Start 60-Second Speedrun →
          </button>
        </div>
      )}

      {phase === 'playing' && current && (
        <div className="speedrun-stage card">
          <div className="speedrun-hud">
            <span className="speedrun-pill">Q {index + 1} / {deck.length}</span>
            <span className={`speedrun-pill${timeLeft <= 12 ? ' is-danger' : ''}`}>⏱ {timeLeft}s</span>
            <span className="speedrun-pill is-accent">⚡ {score} pts</span>
            {combo >= 2 && <span className="speedrun-pill is-combo">🔥 {combo}x</span>}
          </div>

          <div className="speedrun-progress-track">
            <div className="speedrun-progress-fill" style={{ width: `${(timeLeft / 60) * 100}%` }} />
          </div>

          <div className="speedrun-prompt-card">
            <span className="speedrun-prompt-label">INTERVIEW PROMPT</span>
            <h2 className="speedrun-prompt-text">
              {renderXRayPrompt(current.prompt, current.xray, xrayOn)}
            </h2>
          </div>

          <div className="speedrun-options">
            {shuffledOptions.map((opt) => {
              let cls = 'speedrun-option';
              if (feedback) {
                if (opt === current.answer) cls += ' is-correct';
                else if (opt === feedback.picked) cls += ' is-wrong';
                else cls += ' is-dim';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  className={cls}
                  disabled={Boolean(feedback)}
                  onClick={() => handlePick(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className={`speedrun-feedback${feedback.isCorrect ? ' is-correct' : ' is-wrong'}`}>
              <strong>{feedback.isCorrect ? 'Locked in!' : `Missed — it's ${current.answer}.`}</strong>
              <span>{current.why}</span>
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="speedrun-stage card speedrun-summary">
          <span className="proof-eyebrow">RUN COMPLETE</span>
          <h2 className="speedrun-final-score">{score} <span>pts</span></h2>
          <p className="speedrun-final-sub">
            You spotted <strong>{correctCount} / {deck.length}</strong> patterns in <strong>{60 - timeLeft}s</strong>.
            {score >= bestScore && score > 0 ? ' New personal best!' : ` Personal best: ${bestScore} pts.`}
          </p>
          <div className="speedrun-summary-actions">
            <button type="button" className="btn btn-primary" onClick={startRun}>Play Again →</button>
            <button type="button" className="btn btn-secondary" onClick={handleShare}>
              {copied ? '✓ Score Card Copied!' : 'Copy Shareable Score'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
