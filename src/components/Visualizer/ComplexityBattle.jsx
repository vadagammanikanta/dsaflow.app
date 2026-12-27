import React, { useMemo, useState } from 'react';

const SIZES = [100, 1000, 10000, 100000, 1000000];
const OPS_PER_SEC = 1e8;

const FIGHTERS = [
  {
    id: 'quad',
    label: 'O(N²)',
    name: 'Brute Force Nested Loops',
    color: '#e05c5c',
    calc: (n) => n * n,
    tip: 'Checks every pair (i, j). Completely chokes once N hits 10⁵ — classic Time Limit Exceeded.',
    upgrade: 'Replace the inner scan with a HashMap, Sorting + Two Pointers, or Sliding Window.',
  },
  {
    id: 'nlogn',
    label: 'O(N log N)',
    name: 'Sort / Divide & Conquer',
    color: '#e8b84b',
    calc: (n) => Math.max(1, Math.round(n * Math.log2(n))),
    tip: 'Merge Sort, Heap Sort, or sorting before Two Pointers. Handles N = 10⁵ comfortably.',
    upgrade: 'Ask: can I avoid sorting by using a HashMap, Prefix Sum, or Monotonic Stack?',
  },
  {
    id: 'linear',
    label: 'O(N)',
    name: 'Optimal Single Pass',
    color: '#4dbb8a',
    calc: (n) => n,
    tip: 'Gold standard for most array, string, and graph traversal problems.',
    upgrade: 'If input is already sorted or monotonic, check if Binary Search drops it to O(log N).',
  },
  {
    id: 'logn',
    label: 'O(log N)',
    name: 'Binary Search / Balanced Tree',
    color: '#5bc8d4',
    calc: (n) => Math.max(1, Math.ceil(Math.log2(n))),
    tip: 'Even for N = 1,000,000 it finishes in ~20 steps. Practically instant.',
    upgrade: 'You beat the boss! Now verify boundary conditions and integer overflow on mid.',
  },
];

function formatOps(ops) {
  if (ops >= 1e12) return `${(ops / 1e12).toFixed(2)}T`;
  if (ops >= 1e9) return `${(ops / 1e9).toFixed(2)}B`;
  if (ops >= 1e6) return `${(ops / 1e6).toFixed(2)}M`;
  if (ops >= 1e3) return `${(ops / 1e3).toFixed(1)}K`;
  return String(ops);
}

function formatDuration(ops) {
  const sec = ops / OPS_PER_SEC;
  if (sec >= 3600) return `${(sec / 3600).toFixed(1)} hrs (TLE!)`;
  if (sec >= 60) return `${(sec / 60).toFixed(1)} min (TLE!)`;
  if (sec >= 1) return `${sec.toFixed(2)} s (TLE!)`;
  if (sec >= 0.001) return `${(sec * 1000).toFixed(2)} ms`;
  return `${Math.max(0.01, sec * 1e6).toFixed(2)} µs`;
}

const LADDERS = [
  {
    id: 'two-sum',
    title: 'Two Sum Optimization Ladder',
    levels: [
      { tier: 'Level 1 • Brute', bigo: 'O(N²)', move: 'Nested loops check every pair (i, j).' },
      { tier: 'Level 2 • Better', bigo: 'O(N log N)', move: 'Sort value+index pairs, then run converging Two Pointers.' },
      { tier: 'Level 3 • Best', bigo: 'O(N)', move: 'Cache seen values in a HashMap and check (target - x) in O(1).' },
    ],
  },
  {
    id: 'max-sub',
    title: 'Maximum Subarray Optimization Ladder',
    levels: [
      { tier: 'Level 1 • Brute', bigo: 'O(N³)', move: 'Try every (i, j) pair and re-sum the slice inside.' },
      { tier: 'Level 2 • Better', bigo: 'O(N²)', move: 'Reuse running sum while expanding j from i.' },
      { tier: 'Level 3 • Best', bigo: 'O(N)', move: "Kadane's algorithm: restart whenever running sum hurts nums[i]." },
    ],
  },
  {
    id: 'search',
    title: 'Sorted Array Search Ladder',
    levels: [
      { tier: 'Level 1 • Brute', bigo: 'O(N)', move: 'Linear scan from index 0 to N-1.' },
      { tier: 'Level 2 • Best', bigo: 'O(log N)', move: 'Binary Search cuts half the remaining search space every step.' },
    ],
  },
];

export default function ComplexityBattle() {
  const [n, setN] = useState(100000);
  const [raceTick, setRaceTick] = useState(0);
  const [activeId, setActiveId] = useState('quad');
  const [unlockedLevel, setUnlockedLevel] = useState({ 'two-sum': 1, 'max-sub': 1, search: 1 });

  const rows = useMemo(() => {
    const computed = FIGHTERS.map((f) => {
      const ops = f.calc(n);
      const sec = ops / OPS_PER_SEC;
      return {
        ...f,
        ops,
        tle: sec >= 1,
        barPct: Math.min(100, Math.max(4, (Math.log10(ops + 1) / Math.log10(n * n + 1)) * 100)),
      };
    });
    return computed;
  }, [n]);

  const active = rows.find((r) => r.id === activeId) || rows[0];
  const speedup = Math.round((n * n) / Math.max(1, active.ops));

  return (
    <section className="battle-page">
      <div className="speedrun-hero">
        <div className="speedrun-hero-meta">
          <span className="hero-badge">
            <span className="hero-status-dot" />
            Complexity Boss Fight
          </span>
        </div>
        <h1>Watch brute force <span className="hero-gradient-animated">hit TLE in real time.</span></h1>
        <p>Pick an input size <strong>N</strong> and compare how many CPU operations each Big-O class burns at a realistic <strong>10⁸ ops/sec</strong> judge budget.</p>
      </div>

      <div className="card battle-panel">
        <div className="battle-controls">
          <div className="battle-size-group">
            <span className="battle-control-label">Input Size (N)</span>
            <div className="battle-size-pills">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`battle-size-pill${n === sz ? ' is-active' : ''}`}
                  onClick={() => {
                    setN(sz);
                    setRaceTick((t) => t + 1);
                  }}
                >
                  {sz.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setRaceTick((t) => t + 1)}
          >
            Re-run Race ↻
          </button>
        </div>

        <div className="battle-lanes" key={raceTick}>
          {rows.map((row) => (
            <button
              key={row.id}
              type="button"
              className={`battle-lane${activeId === row.id ? ' is-selected' : ''}`}
              onClick={() => setActiveId(row.id)}
            >
              <div className="battle-lane-top">
                <div className="battle-lane-title">
                  <span className="battle-bigo" style={{ color: row.color, borderColor: `${row.color}44`, background: `${row.color}16` }}>
                    {row.label}
                  </span>
                  <strong>{row.name}</strong>
                </div>
                <div className="battle-lane-stats">
                  <span className="battle-ops">{formatOps(row.ops)} ops</span>
                  <span className={`battle-verdict${row.tle ? ' is-tle' : ' is-ac'}`}>
                    {row.tle ? 'TLE' : 'AC'} · {formatDuration(row.ops)}
                  </span>
                </div>
              </div>
              <div className="battle-track">
                <div
                  className="battle-bar"
                  style={{
                    '--target-w': `${row.barPct}%`,
                    background: `linear-gradient(90deg, ${row.color}aa, ${row.color})`,
                  }}
                />
              </div>
            </button>
          ))}
        </div>

        <div className="battle-insight">
          <div>
            <span className="proof-eyebrow">SELECTED: {active.label} • {speedup.toLocaleString()}× FASTER THAN O(N²)</span>
            <h3>{active.name}</h3>
            <p>{active.tip}</p>
          </div>
          <div className="battle-upgrade-box">
            <strong>How to level up</strong>
            <p>{active.upgrade}</p>
          </div>
        </div>
      </div>

      {/* Brute -> Best Optimization Ladders */}
      <div className="card battle-panel">
        <div>
          <span className="proof-eyebrow">BRUTE → BEST LEVELS</span>
          <h2 style={{ margin: '4px 0 0', fontSize: '1.2rem' }}>Unlock each optimization tier one move at a time</h2>
        </div>
        <div className="ladder-grid">
          {LADDERS.map((ladder) => {
            const unlocked = unlockedLevel[ladder.id] || 1;
            return (
              <div key={ladder.id} className="ladder-card">
                <strong>{ladder.title}</strong>
                <div className="ladder-steps">
                  {ladder.levels.map((lvl, idx) => {
                    const isOpen = idx + 1 <= unlocked;
                    return (
                      <div key={lvl.tier} className={`ladder-step${isOpen ? ' is-open' : ''}`}>
                        <div className="ladder-step-top">
                          <span>{lvl.tier}</span>
                          <code>{isOpen ? lvl.bigo : '???'}</code>
                        </div>
                        <p>{isOpen ? lvl.move : 'Try optimizing before unlocking this tier.'}</p>
                      </div>
                    );
                  })}
                </div>
                {unlocked < ladder.levels.length && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setUnlockedLevel((prev) => ({ ...prev, [ladder.id]: unlocked + 1 }))}
                  >
                    Unlock Level {unlocked + 1} →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
