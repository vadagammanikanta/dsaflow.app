import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { curriculum } from '../../../modules/learning/content_a2z';
import { problems } from '../../../modules/arena/problems';

const ROUTE_ITEMS = [
  { id: 'r-dash', type: 'Page', title: 'Dashboard', subtitle: 'Continue button, Daily Mission & overview', to: '/', keywords: 'home start overview mission continue' },
  { id: 'r-profile', type: 'Page', title: 'My Profile', subtitle: 'Stats, language setup, badges, personal bests & preferences', to: '/profile', keywords: 'profile account settings avatar language badges export backup' },
  { id: 'r-placement', type: 'New', title: '10-Min Placement Test', subtitle: 'Optional diagnostic to pick your starting module', to: '/placement', keywords: 'diagnostic level test start onboarding' },
  { id: 'r-revisions', type: 'New', title: 'Revisions & Mistake Journal', subtitle: 'Spaced repetition queue & English/Hinglish mistake log', to: '/revisions', keywords: 'revision spaced mistake journal notes' },
  { id: 'r-step', type: 'New', title: 'Predict Step-Through', subtitle: 'Interactive arrays, pointers & recursion call stack traces', to: '/step-through', keywords: 'predict step trace recursion array pointer' },
  { id: 'r-mock', type: 'New', title: 'Timed Mock Round', subtitle: 'Interview clock + Explain Your Solution rubric & AI score', to: '/mock-round', keywords: 'mock round timer interview explain' },
  { id: 'r-speedrun', type: 'New', title: 'Pattern Speedrun', subtitle: '60-second pattern recognition game + X-Ray mode', to: '/speedrun', keywords: 'game timer xray quiz fast' },
  { id: 'r-battle', type: 'New', title: 'Complexity Battle', subtitle: 'O(N²) vs O(N log N) vs O(N) live race simulator', to: '/battle', keywords: 'big o race boss tle' },
  { id: 'r-roadmap', type: 'Page', title: 'Roadmap', subtitle: '7-phase structured DSA path', to: '/roadmap', keywords: 'plan phases path' },
  { id: 'r-learn', type: 'Page', title: 'Learn', subtitle: 'Interactive curriculum lessons', to: '/learn', keywords: 'modules study lessons' },
  { id: 'r-patterns', type: 'Page', title: 'Patterns', subtitle: '26 core interview coding patterns', to: '/patterns', keywords: 'sliding window dp two pointers' },
  { id: 'r-visualizer', type: 'Page', title: '3D Visualizer', subtitle: 'Stack, heap & pointer visualizer', to: '/visualizer', keywords: 'memory tree graph linked list' },
  { id: 'r-arena', type: 'Page', title: 'Coding Arena', subtitle: 'Solve & judge against hidden test cases', to: '/arena', keywords: 'practice leetcode judge compile' },
  { id: 'r-ide', type: 'Page', title: 'Online IDE', subtitle: 'Multi-language scratchpad compiler', to: '/ide', keywords: 'code editor run python cpp java' },
  { id: 'r-ai', type: 'Page', title: 'dsaflow AI Tutor', subtitle: 'Intuition, Socratic hints, Interviewer & Surgical Diff', to: '/ai', keywords: 'groq chat debug tutor' },
  { id: 'r-quiz', type: 'Page', title: 'Mock Quiz', subtitle: '35 interview MCQ challenges', to: '/quiz', keywords: 'test mcq exam' },
  { id: 'r-duels', type: 'Page', title: '1v1 Duels', subtitle: 'Head-to-head DSA battles', to: '/duels', keywords: 'versus match battle' },
  { id: 'r-planner', type: 'Page', title: 'Study Planner', subtitle: 'Daily schedule & tracking', to: '/planner', keywords: 'calendar schedule goals' },
  { id: 'r-leaderboard', type: 'Page', title: 'Leaderboard', subtitle: 'Compare streaks & weekly progress', to: '/leaderboard', keywords: 'rank top score' },
  { id: 'r-platforms', type: 'Page', title: 'Platforms', subtitle: 'LeetCode, Codeforces, GFG links', to: '/platforms', keywords: 'external sites' },
  { id: 'r-support', type: 'Page', title: 'Support', subtitle: 'Help & ticket submission', to: '/support', keywords: 'contact bug help' },
];

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { updateAppState } = useApp();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => {
        setQuery('');
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 0);
      return () => clearTimeout(id);
    }
  }, [open]);

  const allItems = useMemo(() => {
    const actions = [
      {
        id: 'act-stuck',
        type: 'Action',
        title: 'Stuck? Open Progressive Hints Drawer',
        subtitle: '4-step offline hints (nudge → pattern → pseudocode → solution)',
        keywords: 'stuck hint help solution nudge pseudocode',
        action: () => window.dispatchEvent(new CustomEvent('dsaflow:open-stuck', { detail: { problemId: 'two-sum' } })),
      },
      {
        id: 'act-theme',
        type: 'Action',
        title: 'Toggle Dark / Light Theme',
        subtitle: 'Switch editor & workspace appearance',
        keywords: 'dark light mode theme appearance',
        action: () => {
          const cur = document.documentElement.getAttribute('data-theme') || 'dark';
          const next = cur === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', next);
          localStorage.setItem('dsaflow_theme', next);
        },
      },
      {
        id: 'act-lang-cpp',
        type: 'Action',
        title: 'Switch Practice Language → C++',
        subtitle: 'Set default code language across Learn, IDE & Arena',
        keywords: 'cpp c++ language',
        action: () => updateAppState({ selectedLanguage: 'cpp' }),
      },
      {
        id: 'act-lang-py',
        type: 'Action',
        title: 'Switch Practice Language → Python',
        subtitle: 'Set default code language across Learn, IDE & Arena',
        keywords: 'python py language',
        action: () => updateAppState({ selectedLanguage: 'python' }),
      },
      {
        id: 'act-lang-java',
        type: 'Action',
        title: 'Switch Practice Language → Java',
        subtitle: 'Set default code language across Learn, IDE & Arena',
        keywords: 'java language',
        action: () => updateAppState({ selectedLanguage: 'java' }),
      },
    ];

    const arenaItems = problems.map((p) => ({
      id: `prob-${p.id}`,
      type: 'Arena',
      title: p.title,
      subtitle: `${p.difficulty} • ${p.category || 'Coding Challenge'}`,
      keywords: `arena solve ${p.difficulty} ${p.category || ''}`,
      to: '/arena',
    }));

    const lessonItems = curriculum.map((t) => ({
      id: `lesson-${t.id}`,
      type: 'Module',
      title: t.title,
      subtitle: `${t.category || 'DSA'} • ${t.difficulty || 'Core'}`,
      keywords: `${t.category || ''} ${t.summary || ''} ${t.difficulty || ''}`,
      action: () => {
        updateAppState({ activeLessonId: t.id });
        navigate('/learn');
      },
    }));

    return [...ROUTE_ITEMS, ...actions, ...arenaItems, ...lessonItems];
  }, [navigate, updateAppState]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    const terms = q.split(/\s+/);
    return allItems
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.type} ${item.keywords || ''}`.toLowerCase();
        return terms.every((term) => hay.includes(term));
      })
      .slice(0, 16);
  }, [allItems, query]);

  const runItem = (item) => {
    if (!item) return;
    onClose();
    if (item.action) {
      item.action();
    } else if (item.to) {
      navigate(item.to);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runItem(filtered[selectedIndex] || filtered[0]);
    }
  };

  if (!open) return null;

  return (
    <div className="cmdk-backdrop" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label="Command Palette">
      <div className="cmdk-dialog" onMouseDown={(e) => e.stopPropagation()}>
        <div className="cmdk-search-row">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="cmdk-input"
            placeholder="Jump to a page, module, pattern, or action..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd className="cmdk-kbd">ESC</kbd>
        </div>

        <div className="cmdk-list">
          {filtered.length === 0 ? (
            <div className="cmdk-empty">No matches for &ldquo;{query}&rdquo;. Try &ldquo;speedrun&rdquo;, &ldquo;dp&rdquo;, or &ldquo;theme&rdquo;.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`cmdk-item${idx === selectedIndex ? ' is-selected' : ''}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => runItem(item)}
              >
                <div className="cmdk-item-copy">
                  <span className="cmdk-item-title">{item.title}</span>
                  <span className="cmdk-item-sub">{item.subtitle}</span>
                </div>
                <span className={`cmdk-item-badge badge-${item.type.toLowerCase()}`}>{item.type}</span>
              </button>
            ))
          )}
        </div>

        <div className="cmdk-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>Ctrl</kbd><kbd>K</kbd> Toggle</span>
        </div>
      </div>
    </div>
  );
}
