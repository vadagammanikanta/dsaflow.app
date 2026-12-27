import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import ComplexityPlotter, { analyzeCodeComplexityLocally } from '../Visualizer/ComplexityPlotter';
import { problems } from '../../../modules/arena/problems';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { SafeMarkdown } from '../../services/markdown.jsx';
import { apiFetch } from '../../services/apiClient.js';
import { readScopedJson, writeScopedJson, readScopedString, STORAGE_KEYS } from '../../services/storage.js';
import { computeGhostComparison } from '../../../shared/readiness.js';
import BreakMyCodePanel from './BreakMyCodePanel';
import LangLogo, { LANGUAGE_META, SUPPORTED_LANGUAGES } from '../Layout/LangLogo';

export default function Arena() {
  const { appState, updateAppState, saveApproachNote, upsertRevisionItem, recordSolveTime } = useApp();
  const { user } = useAuth();
  const uid = user?.uid || null;

  // UID-scoped imported problems combined with built-in public catalog
  const [allProblems, setAllProblems] = useState(() => {
    const imported = readScopedJson(STORAGE_KEYS.IMPORTED_PROBLEMS, uid, []);
    return [...problems, ...(Array.isArray(imported) ? imported : [])];
  });

  useEffect(() => {
    const id = setTimeout(() => {
      const imported = readScopedJson(STORAGE_KEYS.IMPORTED_PROBLEMS, uid, []);
      setAllProblems([...problems, ...(Array.isArray(imported) ? imported : [])]);
    }, 0);
    return () => clearTimeout(id);
  }, [uid]);

  const [activeProblemId, setActiveProblemId] = useState(allProblems[0].id);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('testcases');
  const [customInput, setCustomInput] = useState('');
  const [explainResult, setExplainResult] = useState('');
  const [explainLoading, setExplainLoading] = useState(false);
  const [showExplain, setShowExplain] = useState(false);
  const [showThinkBox, setShowThinkBox] = useState(true);
  const [celebrateBurst, setCelebrateBurst] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const resetId = setTimeout(() => setElapsedSec(0), 0);
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => {
      clearTimeout(resetId);
      clearInterval(timer);
    };
  }, [activeProblemId]);

  const ghostBestSec = appState.solveTimes?.[activeProblemId] || 0;
  const ghost = computeGhostComparison(elapsedSec, ghostBestSec);

  // Complexity State hooks
  const [complexityResult, setComplexityResult] = useState({
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    explanation: 'Run code or trigger analysis to calculate algorithmic scaling curves.',
    steps: [
      'Enter your algorithm in the Monaco editor canvas.',
      'The static analyzer traces loops and recursive splits to map its performance curves.'
    ],
    isOptimized: true,
    optimizedSuggestion: ''
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [inputN, setInputN] = useState(50);

  const handleAnalyzeComplexity = async (codeToAnalyze = code) => {
    if (!codeToAnalyze) return;
    setIsAnalyzing(true);
    try {
      const response = await apiFetch('/api/ai-chat', {
        method: 'POST',
        body: JSON.stringify({
          code: codeToAnalyze,
          language: appState.selectedLanguage,
          customApiKey: readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, '')
        })
      });
      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setComplexityResult(data);
    } catch (err) {
      console.warn('[Arena] falling back to local complexity static rules:', err.message);
      const localResult = analyzeCodeComplexityLocally(codeToAnalyze, appState.selectedLanguage);
      setComplexityResult(localResult);
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  // Import problem states
  const [importUrl, setImportUrl] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState('');

  const activeProblem = allProblems.find(p => p.id === activeProblemId);
  const descRef = useRef(null);

  // Resize Panel State
  const [leftWidth, setLeftWidth] = useState(450); // Default problem selector/desc width
  const [bottomHeight, setBottomHeight] = useState(250); // Default console height
  const containerRef = useRef(null);

  // Drag handlers for horizontal resizing (left pane width)
  const handleMouseDownH = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftWidth;

    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const containerWidth = containerRef.current ? containerRef.current.offsetWidth : window.innerWidth;
      const newWidth = Math.max(250, Math.min(containerWidth * 0.6, startWidth + deltaX));
      setLeftWidth(newWidth);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Drag handlers for vertical resizing (bottom pane height)
  const handleMouseDownV = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = bottomHeight;

    const handleMouseMove = (moveEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const containerHeight = containerRef.current ? containerRef.current.offsetHeight : window.innerHeight;
      const newHeight = Math.max(100, Math.min(containerHeight * 0.7, startHeight - deltaY));
      setBottomHeight(newHeight);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  useEffect(() => {
    if (!activeProblem) return;
    const id = setTimeout(() => {
      setCode(activeProblem.starterCode[appState.selectedLanguage] || '');
    }, 0);
    return () => clearTimeout(id);
  }, [activeProblem, appState.selectedLanguage]);

  const handleImportProblem = async (e) => {
    e.preventDefault();
    if (!importUrl.trim()) return;
    setImportLoading(true);
    setImportError('');
    try {
      const res = await apiFetch('/api/import-problem', {
        method: 'POST',
        body: JSON.stringify({ url: importUrl.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to import problem.');

      const newProblem = data.problem;
      if (allProblems.some(p => p.id === newProblem.id)) {
        throw new Error('Problem is already imported or exists.');
      }

      const importedList = readScopedJson(STORAGE_KEYS.IMPORTED_PROBLEMS, uid, []);
      const nextList = [...(Array.isArray(importedList) ? importedList : []), newProblem];
      writeScopedJson(STORAGE_KEYS.IMPORTED_PROBLEMS, uid, nextList);

      setAllProblems(prev => [...prev, newProblem]);
      setActiveProblemId(newProblem.id);
      setImportUrl('');
    } catch (err) {
      setImportError(err.message || 'Import failed.');
    } finally {
      setImportLoading(false);
    }
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    const runTab = activeTab; // Capture current tab state
    setActiveTab('output');
    
    // Trigger complexity analysis in background
    handleAnalyzeComplexity(code);
    
    // Check if we are running a custom stdin input
    if (runTab === 'custominput' && customInput.trim().length > 0) {
      setOutput('⏳ Running with custom input...');
      try {
        const res = await apiFetch('/api/execute', {
          method: 'POST',
          body: JSON.stringify({
            language: appState.selectedLanguage,
            code: code,
            driver: activeProblem.drivers?.[appState.selectedLanguage] || '',
            stdin: customInput
          })
        });

        const data = await res.json();
        if (data.success) {
          setOutput(`Custom Input Run: ✅ Success\n\nOutput:\n${data.output}`);
        } else {
          setOutput(`Custom Input Run: ❌ Error\n\n${data.error || data.stderr || ''}`);
        }
      } catch (err) {
        setOutput(`Execution failed: ${err.message}`);
      } finally {
        setIsRunning(false);
      }
      return;
    }

    // Built-in problems use authoritative server-side judging (evaluates public + hidden cases).
    const isBuiltIn = problems.some(p => p.id === activeProblem.id);
    if (isBuiltIn) {
      setOutput('⏳ Judging against public and hidden test cases...');
      try {
        const res = await apiFetch('/api/judge', {
          method: 'POST',
          body: JSON.stringify({
            problemId: activeProblem.id,
            language: appState.selectedLanguage,
            code,
            includeHidden: true,
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Judging failed.');

        if (data.compilationError) {
          setOutput(`❌ Compilation Error\n\n${data.compilationError}`);
          return;
        }

        const lines = (data.public?.results || []).map((tc) =>
          tc.passed
            ? `Public Case ${tc.caseNumber}: ✅ Passed`
            : `Public Case ${tc.caseNumber}: ❌ ${tc.status}\n\nInput:\n${tc.input}\n\nExpected:\n${tc.expectedOutput}\n\nGot:\n${tc.actualOutput || tc.error}`
        );

        const hiddenSummary = data.hidden?.total > 0
          ? `Hidden Tests: ${data.hidden.passed} / ${data.hidden.total} passed`
          : '';
        const header = data.allPassed
          ? `✅ Accepted (${data.passedCount}/${data.totalCount} test cases passed)`
          : `❌ ${data.status} (${data.passedCount}/${data.totalCount} test cases passed)`;

        if (data.allPassed) {
          setCelebrateBurst(true);
          setTimeout(() => setCelebrateBurst(false), 2400);
          recordSolveTime(activeProblemId, elapsedSec);
          if (activeProblem) {
            upsertRevisionItem({
              id: activeProblem.id,
              title: activeProblem.title,
              type: 'problem',
              pattern: activeProblem.category || 'Arena',
            });
          }
        }

        setOutput([header, hiddenSummary, ...lines].filter(Boolean).join('\n\n════════════════════════════════\n\n'));
      } catch (err) {
        setOutput(`Judging failed: ${err.message}`);
      } finally {
        setIsRunning(false);
      }
      return;
    }

    // Custom imported (AI-drafted) problems run their local driver/test cases directly
    setOutput('⏳ Running imported problem test cases (draft)...');
    try {
      const results = [];
      const cases = activeProblem.testCases || [];
      for (let i = 0; i < cases.length; i++) {
        const tc = cases[i];
        const res = await apiFetch('/api/execute', {
          method: 'POST',
          body: JSON.stringify({
            language: appState.selectedLanguage,
            code,
            driver: activeProblem.drivers?.[appState.selectedLanguage] || '',
            stdin: tc.input
          })
        });
        const data = await res.json();
        if (!data.success) {
          results.push(`Test Case ${i + 1}: ❌ Error\n${data.error || data.stderr || ''}`);
          continue;
        }
        const outStr = (data.output || '').trim();
        const expStr = String(tc.expectedOutput || '').trim();
        results.push(
          outStr === expStr
            ? `Test Case ${i + 1}: ✅ Passed`
            : `Test Case ${i + 1}: ❌ Failed\n\nInput:\n${tc.input}\n\nExpected:\n${expStr}\n\nGot:\n${outStr}`
        );
      }
      setOutput(results.join('\n\n════════════════════════════════\n\n'));
    } catch (err) {
      setOutput(`Execution failed: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleExplainCode = async () => {
    setExplainLoading(true);
    setShowExplain(true);
    setExplainResult('');
    try {
      const customKey = readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, '');
      const res = await apiFetch('/api/ai-chat', {
        method: 'POST',
        body: JSON.stringify({
          customApiKey: customKey || undefined,
          messages: [{
            role: 'user',
            content: `Explain this ${appState.selectedLanguage} code for the problem "${activeProblem.title}" in simple terms. Break it down step by step, explain the algorithm, and state the time and space complexity:\n\n\`\`\`${appState.selectedLanguage}\n${code}\n\`\`\``
          }]
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not explain code.');
      setExplainResult(data.reply || 'Could not explain code.');
    } catch (err) {
      setExplainResult('Error: ' + err.message);
    } finally {
      setExplainLoading(false);
    }
  };

  return (
    <div className="arena-workspace" ref={containerRef}>
      {celebrateBurst && (
        <div className="arena-celebrate" aria-live="polite">
          <div className="arena-confetti" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, idx) => (
              <span
                key={idx}
                className="arena-confetti-piece"
                style={{ '--idx': idx, '--angle': `${idx * 20}deg` }}
              />
            ))}
          </div>
          <div className="arena-celebrate-pill">
            Accepted · All Public &amp; Hidden Tests Passed!
          </div>
        </div>
      )}
      
      {/* Left Pane: Problem Description */}
      <div className="arena-left-pane" style={{ width: `${leftWidth}px`, flex: '0 0 auto' }}>
        <div className="problem-selector-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '6px' }}>
            <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Select Problem:</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="mission-stuck-btn"
                onClick={() => window.dispatchEvent(new CustomEvent('dsaflow:open-stuck', { detail: { problemId: activeProblemId } }))}
                title="Open 4-step progressive hints for this problem"
              >
                Stuck? Hints
              </button>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', background: 'rgba(0, 229, 255, 0.06)', padding: '2px 8px', borderRadius: '50px', border: '1px solid rgba(0, 229, 255, 0.18)', fontWeight: '600' }}>
                📢 Custom URL problems supported!
              </span>
            </div>
          </div>
          <select 
            className="algorithm-selector"
            value={activeProblemId}
            onChange={(e) => setActiveProblemId(e.target.value)}
            style={{ width: '100%' }}
          >
            {allProblems.map(p => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>
        </div>

        {/* Ghost Race against personal best solving time */}
        <div className="ghost-bar">
          <div className="ghost-bar-top">
            <span>
              Timer: <strong>{Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}</strong>
            </span>
            {ghost.hasGhost ? (
              <span className={`ghost-status is-${ghost.status}`}>
                {ghost.status === 'ahead'
                  ? `Ahead of Ghost (${Math.abs(ghost.deltaSec)}s left)`
                  : `Ghost finished ${Math.abs(ghost.deltaSec)}s ago`}
              </span>
            ) : (
              <span className="ghost-status">First run — sets your Ghost PB!</span>
            )}
          </div>
          {ghost.hasGhost && (
            <div className="ghost-track">
              <div className={`ghost-fill is-${ghost.status}`} style={{ width: `${ghost.progressPct}%` }} />
            </div>
          )}
        </div>

        {/* Think Before You Code (English / Hinglish) */}
        <div className="think-box">
          <button
            type="button"
            className="think-box-toggle"
            onClick={() => setShowThinkBox((v) => !v)}
          >
            <span>Think Before You Code</span>
            <small>{showThinkBox ? 'Hide' : 'Write idea in English / Hinglish'}</small>
          </button>
          {showThinkBox && (
            <textarea
              className="think-box-input"
              rows={3}
              placeholder="Plain English ya Hinglish mein idea likho before coding... (e.g. 'ek hashmap rakhunga, target - nums[i] check karunga')"
              value={appState.approachNotes?.[activeProblemId] || ''}
              onChange={(e) => saveApproachNote(activeProblemId, e.target.value)}
            />
          )}
        </div>

        {/* Break My Code edge-case & counterexample helper */}
        <BreakMyCodePanel
          problemId={activeProblemId}
          problemTitle={activeProblem?.title || activeProblemId}
          language={appState.selectedLanguage}
          code={code}
          uid={uid}
          onRunCustom={(stdin) => {
            setCustomInput(stdin);
            setActiveTab('custom');
          }}
        />

        {/* LeetCode / GFG Problem Importer */}
        <form onSubmit={handleImportProblem} style={{ marginTop: '16px', background: 'rgba(255, 255, 255, 0.02)', padding: '14px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
          <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: '8px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>🔗</span> Import LeetCode / GFG Problem
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input 
              type="url" 
              className="text-input" 
              placeholder="Paste LeetCode/GFG URL..." 
              value={importUrl}
              onChange={e => setImportUrl(e.target.value)}
              style={{ flexGrow: 1, padding: '6px 12px', fontSize: '0.8rem', background: 'var(--bg-input)', border: '1px solid var(--border-glass)', borderRadius: '6px', color: '#fff' }}
              required
            />
            <button 
              type="submit" 
              className="btn btn-primary btn-sm" 
              disabled={importLoading}
              style={{ padding: '6px 12px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
            >
              {importLoading ? '⏳ Importing...' : 'Import'}
            </button>
          </div>
          {importError && (
            <div style={{ color: 'var(--accent-rose)', fontSize: '0.72rem', marginTop: '6px', fontWeight: '500' }}>
              ⚠️ {importError}
            </div>
          )}
        </form>

        <div
          ref={descRef}
          className="problem-content"
          style={{ color: 'var(--text-secondary)', padding: '20px', overflowY: 'auto' }}
        >
          {activeProblem?.source === 'ai-generated-unverified' && (
            <div style={{ marginBottom: '12px', padding: '8px 12px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', color: '#fbbf24', fontSize: '0.75rem' }}>
              AI-generated draft problem — verify constraints and expected outputs carefully.
            </div>
          )}
          <SafeMarkdown content={activeProblem?.content || ''} />
        </div>
      </div>

      {/* Resize Handle 1 (Horizontal) */}
      <div 
        className="arena-resize-handle" 
        id="arena-handle-1"
        onMouseDown={handleMouseDownH}
      ></div>

      {/* Right Container: Editor & Output */}
      <div className="arena-right-container">
        
        {/* Top Right Pane: Code Editor */}
        <div className="arena-top-right-pane">
          <div className="editor-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div className="arena-lang-tabs" role="tablist" aria-label="Coding language">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const meta = LANGUAGE_META[lang];
                  const active = appState.selectedLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`arena-lang-tab ${active ? 'active' : ''}`}
                      onClick={() => updateAppState({ selectedLanguage: lang })}
                      title={`Switch to ${meta.name}`}
                    >
                      <LangLogo lang={lang} size={15} />
                      <span>{meta.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary btn-sm" onClick={handleExplainCode} style={{ padding: '4px 10px', fontSize: '0.8rem', background: 'var(--accent-purple-glow)', borderColor: 'rgba(124,77,255,0.3)', color: 'var(--accent-purple)' }} disabled={!code.trim() || explainLoading}>
                🧠 Explain Code
              </button>
              <button 
                className="btn btn-secondary btn-sm" 
                onClick={() => setCode(activeProblem.starterCode[appState.selectedLanguage] || '')}
                style={{ padding: '4px 10px', fontSize: '0.8rem' }}
              >
                🔄 Reset
              </button>
            </div>
          </div>
          <div className="arena-editor-canvas">
            <Editor
              height="100%"
              theme="vs-dark"
              language={appState.selectedLanguage === 'cpp' ? 'cpp' : appState.selectedLanguage}
              value={code}
              onChange={val => setCode(val)}
              options={{ 
                minimap: { enabled: false }, 
                fontSize: 14, 
                fontFamily: 'var(--font-code)' 
              }}
            />
          </div>
        </div>

        {/* Resize Handle 2 (Vertical) */}
        <div 
          className="arena-resize-handle-v" 
          id="arena-handle-2"
          onMouseDown={handleMouseDownV}
        ></div>

        {/* Bottom Right Pane: Console & Output */}
        <div className="arena-bottom-right-pane" style={{ height: `${bottomHeight}px` }}>
          <div className="console-tabs-header">
            <div className="console-tabs">
              <button 
                className={`console-tab ${activeTab === 'testcases' ? 'active' : ''}`}
                onClick={() => setActiveTab('testcases')}
              >
                📋 Test Cases
              </button>
              <button 
                className={`console-tab ${activeTab === 'custominput' ? 'active' : ''}`}
                onClick={() => setActiveTab('custominput')}
              >
                ⌨️ Custom Input
              </button>
              <button 
                className={`console-tab ${activeTab === 'output' ? 'active' : ''}`}
                onClick={() => setActiveTab('output')}
              >
                💻 Result
              </button>
              <button 
                className={`console-tab ${activeTab === 'complexity' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('complexity');
                  handleAnalyzeComplexity();
                }}
              >
                📊 Complexity
              </button>
            </div>
            <div className="console-actions">
              <button 
                className="btn btn-accent" 
                onClick={handleRunCode}
                disabled={isRunning}
                style={{ padding: '6px 16px', fontSize: '0.82rem' }}
              >
                {isRunning ? '⏳ Running...' : '▶ Run Code'}
              </button>
            </div>
          </div>

          <div className="console-tab-body">
            {/* Test Cases */}
            {activeTab === 'testcases' && (
              <div className="console-tab-content active" id="arena-tab-testcases">
                <div className="testcase-list">
                  {activeProblem?.testCases.filter(t => !t.isHidden).map((tc, idx) => (
                    <div key={idx} className="testcase-item">
                      <div className="testcase-title">Case {idx + 1}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '2px' }}>Input:</div>
                      <div className="testcase-io">{tc.input}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '2px' }}>Expected Output:</div>
                      <div className="testcase-io">{tc.expectedOutput}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Input */}
            {activeTab === 'custominput' && (
              <div className="console-tab-content" id="arena-tab-custominput">
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Provide stdin input parameters (one per line):
                </label>
                <textarea 
                  id="arena-custom-input-val" 
                  className="text-input console-textarea" 
                  placeholder="e.g.&#10;[2,7,11,15]&#10;9"
                  value={customInput}
                  onChange={e => setCustomInput(e.target.value)}
                />
              </div>
            )}

            {/* Output */}
            {activeTab === 'output' && (
              <div className="console-tab-content" id="arena-tab-output">
                <div id="arena-output-status" className="arena-status-badge">
                  {isRunning ? '⏳ Executing...' : 'Execution result:'}
                </div>
                <div id="arena-output-val" className="console-output">
                  {output || 'Run code to see execution result...'}
                </div>
              </div>
            )}

            {/* Complexity Tab */}
            {activeTab === 'complexity' && (
              <div className="console-tab-content active" id="arena-tab-complexity" style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{
                    flex: '1 1 140px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <div style={{ fontSize: '1.8rem' }}>⏱️</div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Time Complexity</div>
                      <div style={{ 
                        fontSize: '1.3rem', 
                        fontWeight: 800, 
                        color: 'var(--accent-cyan)',
                        fontFamily: 'var(--font-code)' 
                      }}>
                        {complexityResult.timeComplexity}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    flex: '1 1 140px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <div style={{ fontSize: '1.8rem' }}>💾</div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Space Complexity</div>
                      <div style={{ 
                        fontSize: '1.3rem', 
                        fontWeight: 800, 
                        color: 'var(--accent-purple)',
                        fontFamily: 'var(--font-code)' 
                      }}>
                        {complexityResult.spaceComplexity}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => handleAnalyzeComplexity()} 
                      disabled={isAnalyzing || !code}
                      style={{ padding: '8px 16px', fontSize: '0.8rem', height: '100%' }}
                    >
                      {isAnalyzing ? '⏳ Analyzing...' : '🔄 Re-Analyze'}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '20px', flexDirection: 'row', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        Asymptotic Scaling Curves
                      </label>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Current N: <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-code)' }}>{inputN}</strong>
                      </span>
                    </div>

                    <input 
                      type="range"
                      min="1"
                      max="100"
                      value={inputN}
                      onChange={e => setInputN(parseInt(e.target.value))}
                      style={{ 
                        width: '100%', 
                        accentColor: 'var(--accent-cyan)', 
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.06)',
                        height: '6px',
                        borderRadius: '3px'
                      }}
                    />

                    <ComplexityPlotter activeComplexity={complexityResult.timeComplexity} n={inputN} />
                  </div>

                  <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <h4 style={{ fontSize: '0.86rem', margin: '0 0 6px 0', color: 'var(--text-primary)' }}>Analysis Summary</h4>
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                        {complexityResult.explanation}
                      </p>
                    </div>

                    <div>
                      <h4 style={{ fontSize: '0.86rem', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Derivation Steps</h4>
                      <ul style={{ paddingLeft: '16px', margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {complexityResult.steps && complexityResult.steps.map((step, idx) => (
                          <li key={idx} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {complexityResult.optimizedSuggestion && (
                      <div style={{
                        background: 'rgba(255, 109, 0, 0.05)',
                        border: '1px solid rgba(255, 109, 0, 0.2)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>💡</span> Optimization Suggestion
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                          {complexityResult.optimizedSuggestion}
                        </div>
                      </div>
                    )}

                    {!complexityResult.optimizedSuggestion && complexityResult.isOptimized && (
                      <div style={{
                        background: 'rgba(16, 185, 129, 0.05)',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.78rem',
                        color: 'var(--accent-emerald)'
                      }}>
                        <span>✨</span> Your algorithm's time complexity is fully optimized!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Explain Code Modal */}
      {showExplain && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setShowExplain(false)}>
          <div style={{ background: '#0d1117', border: '1px solid rgba(124,77,255,0.3)', borderRadius: '20px', padding: '28px 28px 24px', maxWidth: '560px', width: '92%', maxHeight: '80vh', overflowY: 'auto', position: 'relative' }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowExplain(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#94a3b8', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer' }}>✕</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <span style={{ fontSize: '1.5rem' }}>🧠</span>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', color: '#f1f5f9' }}>Code Explanation</h3>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>Powered by Groq AI</p>
              </div>
            </div>
            {explainLoading ? (
              <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                <div style={{ fontSize: '2rem', marginBottom: '12px', animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</div>
                <p>Analyzing your code...</p>
              </div>
            ) : (
              <div style={{ color: '#cbd5e1', fontSize: '0.875rem', lineHeight: 1.7, whiteSpace: 'pre-wrap', fontFamily: 'var(--font-main)' }}>
                {explainResult}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
