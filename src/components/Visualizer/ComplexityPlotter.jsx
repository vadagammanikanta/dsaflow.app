import React from 'react';

export const COMPLEXITY_SERIES = Object.freeze([
  { label: 'O(1)', key: 'o(1)', color: 'var(--accent-emerald)', desc: 'Constant Time' },
  { label: 'O(log N)', key: 'o(log n)', color: 'var(--accent-cyan)', desc: 'Logarithmic Time' },
  { label: 'O(N)', key: 'o(n)', color: 'var(--accent-purple)', desc: 'Linear Time' },
  { label: 'O(N log N)', key: 'o(n log n)', color: 'var(--accent-orange)', desc: 'Linearithmic Time' },
  { label: 'O(N^2)', key: 'o(n^2)', color: 'var(--accent-rose)', desc: 'Quadratic Time' },
  { label: 'O(2^N)', key: 'o(2^n)', color: '#ff007f', desc: 'Exponential Time' },
  { label: 'O(N!)', key: 'o(n!)', color: '#fbbf24', desc: 'Factorial Time' },
]);

export function normalizeComplexityKey(value) {
  return String(value || '')
    .replace(/²/g, '^2')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function resolveComplexityItem(activeComplexity) {
  const cleanActive = normalizeComplexityKey(activeComplexity);
  // Check exact match against normalized keys first so O(N log N) never matches O(N) or O(log N)
  const exact = COMPLEXITY_SERIES.find(item => cleanActive === normalizeComplexityKey(item.key));
  if (exact) return exact;

  // Check aliases from longest/most-specific to simplest
  const priorityOrder = ['o(n!)', 'o(2^n)', 'o(n^2)', 'o(nlogn)', 'o(logn)', 'o(n)', 'o(1)'];
  for (const key of priorityOrder) {
    if (cleanActive.includes(key)) {
      return COMPLEXITY_SERIES.find(item => normalizeComplexityKey(item.key) === key) || COMPLEXITY_SERIES[2];
    }
  }
  return COMPLEXITY_SERIES[2]; // Default O(N)
}

export default function ComplexityPlotter({ activeComplexity = 'O(N)', n = 50 }) {
  const width = 500;
  const height = 280;
  const marginLeft = 50;
  const marginRight = 30;
  const marginTop = 25;
  const marginBottom = 45;
  const plottingWidth = width - marginLeft - marginRight;
  const plottingHeight = height - marginTop - marginBottom;
  const maxY = 600;

  const getX = (val) => marginLeft + (val / 100) * plottingWidth;
  const getY = (ops) => height - marginBottom - (Math.min(ops, maxY) / maxY) * plottingHeight;

  const calculateOps = (complexityKey, inputSize) => {
    const key = normalizeComplexityKey(complexityKey);
    if (key === 'o(1)') return 15;
    if (key === 'o(logn)') return 10 + 25 * Math.log2(Math.max(inputSize, 1));
    if (key === 'o(nlogn)') return 0.85 * inputSize * Math.log2(Math.max(inputSize, 2));
    if (key === 'o(n)') return 4.2 * inputSize;
    if (key === 'o(n^2)' || key === 'o(n2)') return 0.08 * inputSize * inputSize;
    if (key === 'o(2^n)') return 0.2 * Math.pow(2, Math.min(inputSize, 12));
    if (key === 'o(n!)') {
      let fact = 1;
      for (let i = 1; i <= Math.min(inputSize, 7); i++) fact *= i;
      return 0.2 * fact;
    }
    return 4.2 * inputSize;
  };

  const getPathData = (complexityKey) => {
    const points = [];
    for (let i = 1; i <= 100; i += 2) {
      points.push(`${getX(i)},${getY(calculateOps(complexityKey, i))}`);
    }
    return `M ${points.join(' L ')}`;
  };

  const activeItem = resolveComplexityItem(activeComplexity);
  const activeOps = calculateOps(activeItem.key, n);
  const activeX = getX(n);
  const activeY = getY(activeOps);

  const gridLinesX = [20, 40, 60, 80, 100];
  const gridLinesY = [150, 300, 450, 600];

  return (
    <div className="complexity-plot-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div
        className="complexity-chart-card"
        style={{
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          border: '1px solid var(--border-glass)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="auto" style={{ display: 'block' }}>
          <defs>
            <filter id="active-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {gridLinesX.map((tick, index) => (
            <line key={`grid-x-${index}`} x1={getX(tick)} y1={getY(0)} x2={getX(tick)} y2={getY(maxY)} stroke="var(--border-glass)" strokeWidth="0.8" strokeDasharray="2 3" />
          ))}
          {gridLinesY.map((tick, index) => (
            <line key={`grid-y-${index}`} x1={getX(0)} y1={getY(tick)} x2={getX(100)} y2={getY(tick)} stroke="var(--border-glass)" strokeWidth="0.8" strokeDasharray="2 3" />
          ))}

          <line x1={marginLeft} y1={getY(0)} x2={marginLeft} y2={getY(maxY)} stroke="var(--text-muted)" strokeWidth="1.2" />
          <line x1={getX(0)} y1={height - marginBottom} x2={getX(100)} y2={height - marginBottom} stroke="var(--text-muted)" strokeWidth="1.2" />

          {gridLinesX.map((tick, index) => (
            <text key={`lbl-x-${index}`} x={getX(tick)} y={height - marginBottom + 16} fill="var(--text-secondary)" fontSize="9" textAnchor="middle" fontFamily="var(--font-main)">{tick}</text>
          ))}
          <text x={marginLeft - 8} y={getY(maxY) + 4} fill="var(--text-secondary)" fontSize="9" textAnchor="end" fontFamily="var(--font-main)">Max ops</text>
          <text x={marginLeft - 8} y={getY(0)} fill="var(--text-secondary)" fontSize="9" textAnchor="end" fontFamily="var(--font-main)">0</text>
          <text x={marginLeft + plottingWidth / 2} y={height - 10} fill="var(--text-secondary)" fontSize="10.5" fontWeight="500" textAnchor="middle" fontFamily="var(--font-main)" letterSpacing="0.04em">Input Size (N)</text>
          <text transform={`rotate(-90) translate(${-marginTop - plottingHeight / 2}, 14)`} fill="var(--text-secondary)" fontSize="10.5" fontWeight="500" textAnchor="middle" fontFamily="var(--font-main)" letterSpacing="0.04em">Operations / Time</text>

          {COMPLEXITY_SERIES.map((item) => {
            const isSelf = activeItem.key === item.key;
            return (
              <path
                key={item.key}
                d={getPathData(item.key)}
                fill="none"
                stroke={item.color}
                strokeWidth={isSelf ? 3.5 : 1.5}
                strokeDasharray={isSelf ? 'none' : '3 3'}
                opacity={isSelf ? 1 : 0.28}
                filter={isSelf ? 'url(#active-glow)' : 'none'}
                style={{ transition: 'stroke-width 0.2s, opacity 0.2s' }}
              />
            );
          })}

          <line x1={activeX} y1={getY(0)} x2={activeX} y2={getY(maxY)} stroke="var(--accent-cyan)" strokeWidth="1.2" strokeDasharray="5 4" opacity="0.55" />
          <circle cx={activeX} cy={activeY} r="7" fill={activeItem.color} stroke="#ffffff" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.7))' }} />
          <circle cx={activeX} cy={activeY} r="12" fill="none" stroke={activeItem.color} strokeWidth="1.5" opacity="0.6">
            <animate attributeName="r" values="7;15;7" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0;0.8" dur="2s" repeatCount="indefinite" />
          </circle>

          <g transform={`translate(${activeX > width - 130 ? activeX - 125 : activeX + 12}, ${activeY > height - 80 ? activeY - 55 : activeY - 15})`}>
            <rect width="112" height="40" rx="6" fill="rgba(7, 8, 16, 0.9)" stroke="var(--border-glass)" strokeWidth="1" />
            <text x="8" y="16" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="var(--font-main)">{activeItem.label} complexity</text>
            <text x="8" y="30" fill="var(--text-secondary)" fontSize="9" fontFamily="var(--font-main)">~{Math.round(activeOps).toLocaleString()} simulated ops</text>
          </g>
        </svg>

        <div
          className="graph-badge"
          style={{
            position: 'absolute',
            top: '12px',
            right: '16px',
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid var(--border-glass)',
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '0.72rem',
            color: activeItem.color,
            fontFamily: 'var(--font-code)',
            fontWeight: 700,
          }}
        >
          ACTIVE: {activeItem.label} ({activeItem.desc})
        </div>
      </div>

      <div className="complexity-comparison-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '8px' }}>
        {COMPLEXITY_SERIES.map((item) => {
          const isSelf = activeItem.key === item.key;
          const cmpOps = calculateOps(item.key, n);
          return (
            <div
              key={item.key}
              style={{
                background: isSelf ? `${item.color}15` : 'rgba(255, 255, 255, 0.02)',
                border: isSelf ? `1px solid ${item.color}45` : '1px solid var(--border-glass)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: isSelf ? item.color : 'var(--text-primary)', marginTop: '4px', fontFamily: 'var(--font-code)' }}>
                {Math.round(cmpOps).toLocaleString()}
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginTop: '2px' }}>operations</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function stripComments(code, isPython) {
  const withoutBlock = String(code || '').replace(/\/\*[\s\S]*?\*\//g, '');
  return withoutBlock.split('\n').map((raw) => {
    const line = isPython ? raw.replace(/#.*/, '') : raw.replace(/\/\/.*/, '');
    return line;
  }).filter(l => l.trim().length > 0);
}

function computeMaxLoopNesting(rawLines, isPython) {
  const loopRe = isPython ? /^\s*(?:for\s+.+\s+in\s+|while\s+)/ : /\b(?:for|while)\s*\(/;
  let maxDepth = 0;

  if (isPython) {
    // Track indentation levels of active loops so sequential loops don't falsely stack.
    const loopIndentStack = [];
    for (const line of rawLines) {
      const indent = line.match(/^\s*/)[0].length;
      while (loopIndentStack.length > 0 && indent <= loopIndentStack[loopIndentStack.length - 1]) {
        loopIndentStack.pop();
      }
      if (loopRe.test(line)) {
        loopIndentStack.push(indent);
        if (loopIndentStack.length > maxDepth) {
          maxDepth = loopIndentStack.length;
        }
      }
    }
    return maxDepth;
  }

  // Brace-delimited languages (JS, C++, Java, etc.)
  const loopBraceStack = [];
  let braceDepth = 0;
  for (const line of rawLines) {
    const trimmed = line.trim();
    if (loopRe.test(trimmed)) {
      loopBraceStack.push(braceDepth);
      if (loopBraceStack.length > maxDepth) maxDepth = loopBraceStack.length;
    }
    const opens = (trimmed.match(/\{/g) || []).length;
    const closes = (trimmed.match(/\}/g) || []).length;
    braceDepth += opens - closes;
    while (loopBraceStack.length > 0 && braceDepth <= loopBraceStack[loopBraceStack.length - 1]) {
      loopBraceStack.pop();
    }
  }
  return maxDepth;
}

function detectRecursionPattern(cleanCode, isPython) {
  const defRe = isPython
    ? /\bdef\s+([A-Za-z_]\w*)\s*\(/g
    : /\b(?:function\s+([A-Za-z_]\w*)|(?:void|int|long|double|boolean|bool|String|string|auto)\s+([A-Za-z_]\w*))\s*\(/g;

  let match;
  while ((match = defRe.exec(cleanCode)) !== null) {
    const name = match[1] || match[2];
    if (!name || name === 'main' || name.length < 2) continue;
    const callRe = new RegExp(`\\b${name}\\s*\\(`, 'g');
    const calls = (cleanCode.match(callRe) || []).length;
    // Subtract 1 for the function definition itself
    const selfCalls = calls - 1;
    if (selfCalls >= 1) {
      const hasHalving = /\/\s*2|>>\s*1|mid\b/.test(cleanCode);
      if (selfCalls >= 2) {
        return hasHalving
          ? { type: 'divide_and_conquer', name, selfCalls }
          : { type: 'branching', name, selfCalls };
      }
      return hasHalving
        ? { type: 'log_linear', name, selfCalls }
        : { type: 'linear', name, selfCalls };
    }
  }
  return null;
}

// Local heuristic fallback — clearly marks confidence as advisory.
export function analyzeCodeComplexityLocally(code, language = '') {
  const lang = String(language || '').toLowerCase();
  const isPython = lang === 'python' || lang === 'py';
  const rawLines = stripComments(code, isPython);
  const cleanCode = rawLines.join('\n');
  const cleanLower = cleanCode.toLowerCase();

  let timeComplexity = 'O(1)';
  let spaceComplexity = 'O(1)';
  let explanation = 'Heuristic estimate: no loops or recursive calls detected.';
  let steps = ['No loop constructs or recursive self-calls matched heuristic rules.'];
  let isOptimized = true;
  let optimizedSuggestion = '';

  const hasLogUpdate = /\/=|\*=|>>=|<<=|\bbinary[_]?search\b/.test(cleanLower);
  const maxLoopNesting = computeMaxLoopNesting(rawLines, isPython);
  const recursion = detectRecursionPattern(cleanCode, isPython);
  const allocatesCollection = /\bpush\b|\bappend\b|\bnew\s+|\bdict\b|\bmap\b|\bset\b|\bvector\b|\bhashmap\b/i.test(cleanCode);

  if (recursion) {
    if (recursion.type === 'branching') {
      timeComplexity = 'O(2^N)';
      spaceComplexity = 'O(N)';
      explanation = `Heuristic estimate: function "${recursion.name}" makes ${recursion.selfCalls} recursive calls per invocation without obvious halving, suggesting branching exponential growth.`;
      steps = [
        `Detected ${recursion.selfCalls} recursive calls to "${recursion.name}".`,
        'Multiple overlapping subproblems per call typically form a branching recursion tree.',
      ];
      isOptimized = false;
      optimizedSuggestion = 'Consider memoization or bottom-up dynamic programming to avoid recomputing overlapping subproblems.';
    } else if (recursion.type === 'divide_and_conquer') {
      timeComplexity = 'O(N log N)';
      spaceComplexity = 'O(log N)';
      explanation = `Heuristic estimate: function "${recursion.name}" recurses ${recursion.selfCalls} times with midpoint/halving pattern.`;
      steps = [
        `Detected ${recursion.selfCalls} recursive calls to "${recursion.name}" with division/halving.`,
        'Typical of divide-and-conquer algorithms such as Merge Sort.',
      ];
    } else if (recursion.type === 'log_linear') {
      timeComplexity = 'O(log N)';
      spaceComplexity = 'O(log N)';
      explanation = `Heuristic estimate: single recursive call to "${recursion.name}" halving the input.`;
      steps = ['Single recursive call per step with input halving (e.g., recursive binary search).'];
    } else {
      timeComplexity = 'O(N)';
      spaceComplexity = 'O(N)';
      explanation = `Heuristic estimate: linear recursion detected in "${recursion.name}" (1 recursive call per step).`;
      steps = [
        `Detected 1 recursive self-call inside "${recursion.name}" (e.g., factorial or linear traversal).`,
        'Call stack depth grows linearly with N unless converted to an iterative loop.',
      ];
    }
  } else if (maxLoopNesting >= 2) {
    timeComplexity = maxLoopNesting >= 3 ? 'O(N^2)' : 'O(N^2)';
    explanation = `Heuristic estimate: detected loop nesting depth of ${maxLoopNesting}. Verify loop bounds manually for exact Big-O.`;
    steps = [
      `Detected ${maxLoopNesting} nested loop levels.`,
      'Nested loops over N elements typically scale quadratically or higher.',
    ];
    isOptimized = false;
    optimizedSuggestion = 'Check whether a hash map, sorting, sliding window, or two-pointer approach can reduce nesting.';
    if (allocatesCollection) spaceComplexity = 'O(N)';
  } else if (maxLoopNesting === 1) {
    if (hasLogUpdate) {
      timeComplexity = 'O(log N)';
      explanation = 'Heuristic estimate: single loop with multiplicative/divisive update.';
      steps = ['Detected 1 loop level combined with halving/doubling step update.'];
    } else {
      timeComplexity = 'O(N)';
      explanation = 'Heuristic estimate: single-level loop(s) detected (sequential loops sum to O(N)).';
      steps = ['Detected maximum loop nesting depth of 1.'];
    }
    if (allocatesCollection) spaceComplexity = 'O(N)';
  }

  return {
    timeComplexity,
    spaceComplexity,
    explanation: `[Local heuristic — advisory estimate] ${explanation}`,
    steps,
    isOptimized,
    optimizedSuggestion,
    confidence: 'low-heuristic',
    analysisSource: 'local-heuristic',
  };
}
