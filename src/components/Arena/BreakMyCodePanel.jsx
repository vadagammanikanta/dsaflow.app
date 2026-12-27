import React, { useState } from 'react';
import { apiFetch } from '../../services/apiClient.js';
import { SafeMarkdown } from '../../services/markdown.jsx';
import { readScopedString, STORAGE_KEYS } from '../../services/storage.js';

const EDGE_CASES = {
  'two-sum': [
    { label: 'Duplicates summing to target', stdin: '[3,3]\n6', why: 'Catches inserting nums[i] into map BEFORE checking target - nums[i].' },
    { label: 'Negative numbers', stdin: '[-3,4,3,90]\n0', why: 'Catches assumptions that numbers are strictly positive.' },
    { label: 'Match at final element', stdin: '[1,2,3,7]\n10', why: 'Catches off-by-one loop bounds (i < n - 1).' },
  ],
  'reverse-string': [
    { label: 'Single character', stdin: '"a"', why: 'Catches loops that index s[1] or fail on len === 1.' },
    { label: 'Even length', stdin: '"abcd"', why: 'Catches middle-swap mistakes.' },
    { label: 'Spaces & punctuation', stdin: '"a.b, c"', why: 'Catches stripping or regex bugs.' },
  ],
  'valid-parentheses': [
    { label: 'Unclosed openers', stdin: '"((("', why: 'Catches returning true without verifying stack is empty at end.' },
    { label: 'Starts with closer', stdin: '")()"', why: 'Catches popping from an empty stack.' },
    { label: 'Wrongly nested', stdin: '"([)]"', why: 'Catches counting totals instead of LIFO matching.' },
  ],
};

const DEFAULT_EDGE_CASES = [
  { label: 'Minimum / empty input', stdin: '', why: 'Catches missing base cases and null/length-0 crashes.' },
  { label: 'Single element', stdin: '1', why: 'Catches loops that assume index 1 exists.' },
  { label: 'All identical / duplicates', stdin: '[2,2,2,2]', why: 'Catches strict < vs <= boundary bugs.' },
];

export default function BreakMyCodePanel({ problemId, problemTitle, language, code, uid, onRunCustom }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const cases = EDGE_CASES[problemId] || DEFAULT_EDGE_CASES;

  const handleFindCounterexample = async () => {
    if (!code?.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const res = await apiFetch('/api/ai-chat', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'surgical_diff',
          customApiKey: readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, '') || undefined,
          messages: [{
            role: 'user',
            content: `Problem: ${problemTitle}\nLanguage: ${language}\nFind the SMALLEST failing input that breaks this code (if any) and trace step by step why it fails:\n\`\`\`${language}\n${code}\n\`\`\``,
          }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI analysis unavailable.');
      setResult(data.reply || 'No counterexample found.');
    } catch (err) {
      setResult(`Could not analyze: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="think-box break-box">
      <button type="button" className="think-box-toggle" onClick={() => setOpen((o) => !o)}>
        <span>Break My Code</span>
        <small>{open ? 'Hide' : 'Try edge cases & trace bugs'}</small>
      </button>
      {open && (
        <div className="break-box-body">
          <p className="break-note">Runs strictly on the external sandbox (never on the app server).</p>
          <div className="break-cases">
            {cases.map((ec) => (
              <div key={ec.label} className="break-case-row">
                <div>
                  <strong>{ec.label}</strong>
                  <small>{ec.why}</small>
                </div>
                {ec.stdin && onRunCustom && (
                  <button
                    type="button"
                    className="mission-stuck-btn"
                    onClick={() => onRunCustom(ec.stdin)}
                  >
                    Load Case
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={loading || !code?.trim()}
            onClick={handleFindCounterexample}
          >
            {loading ? 'Tracing counterexample...' : 'Find Small Failing Input (AI Trace)'}
          </button>
          {result && (
            <div className="break-result">
              <SafeMarkdown content={result} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
