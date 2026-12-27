import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { SafeMarkdown } from '../../services/markdown.jsx';
import { apiFetch } from '../../services/apiClient.js';
import { readScopedJson, writeScopedJson, readScopedString, writeScopedString, removeScopedKey, STORAGE_KEYS } from '../../services/storage.js';
import { todayStr } from '../../../shared/dates.js';

/* ── Suggested Prompt Categories ── */
const PROMPT_CATEGORIES = [
  {
    icon: '🧠',
    label: 'Core DSA',
    color: 'cyan',
    prompts: [
      'Explain Two Sum using HashMap with code',
      'What is the difference between BFS and DFS?',
      'How does Binary Search work? Give me code.',
      'Explain Merge Sort with time complexity',
    ]
  },
  {
    icon: '⚡',
    label: 'Patterns',
    color: 'purple',
    prompts: [
      'Explain sliding window technique with an example',
      'When to use Two Pointers vs Sliding Window?',
      'Explain the fast & slow pointer pattern',
      'What is the monotonic stack pattern?',
    ]
  },
  {
    icon: '🏆',
    label: 'Placement Prep',
    color: 'amber',
    prompts: [
      'Top 5 array problems for FAANG interviews',
      'When to use Greedy vs Dynamic Programming?',
      'Explain Dijkstra\'s algorithm step by step',
      'How to detect a cycle in a Linked List?',
    ]
  },
  {
    icon: '🐛',
    label: 'Debug & Analyze',
    color: 'rose',
    prompts: [
      'What is the time complexity of QuickSort?',
      'How to analyze space complexity of recursion?',
      'Explain amortized analysis with an example',
      'What are common DP anti-patterns?',
    ]
  },
];

const ALL_PROMPTS = PROMPT_CATEGORIES.flatMap(c => c.prompts);

const AI_MODES = [
  { id: 'tutor', label: 'Full Tutor', desc: 'Approach → Steps → Code → Big-O' },
  { id: 'intuition', label: '2 AM Intuition', desc: 'Analogy & pattern clue — zero code spoilers' },
  { id: 'socratic', label: 'Socratic Hints', desc: 'One surgical hint at a time' },
  { id: 'surgical_diff', label: 'Surgical Diff', desc: 'Exact bug line + minimal counterexample' },
];

/* ── Copy to Clipboard Hook ── */
function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = useCallback((text) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);
  return [copied, copy];
}

/* ── Safe Markdown Rendering handled by <SafeMarkdown /> (no dangerouslySetInnerHTML) ── */

/* ── Typing Indicator ── */
function TypingIndicator() {
  return (
    <div className="ai-message ai-message--bot">
      <div className="ai-message-avatar ai-avatar-bot">
        <span className="ai-bot-icon">✦</span>
      </div>
      <div className="ai-message-bubble ai-message-bubble--bot">
        <div className="ai-typing-dots">
          <span /><span /><span />
        </div>
        <span className="ai-typing-label">Thinking…</span>
      </div>
    </div>
  );
}

/* ── Code Block with Copy ── */
function MessageBubble({ msg, msgIndex, speakingMsgId, onSpeakToggle }) {
  const isUser = msg.role === 'user';
  const [copied, copy] = useCopy();
  const isSpeaking = speakingMsgId === msgIndex;

  return (
    <div className={`ai-message ${isUser ? 'ai-message--user' : 'ai-message--bot'}`}>
      {!isUser && (
        <div className="ai-message-avatar ai-avatar-bot">
          <span className="ai-bot-icon">✦</span>
        </div>
      )}
      <div className={`ai-message-bubble ${isUser ? 'ai-message-bubble--user' : 'ai-message-bubble--bot'}`}>
        {isUser ? (
          <p style={{ margin: 0 }}>{msg.content}</p>
        ) : (
          <div className="ai-message-content">
            <SafeMarkdown content={msg.content} />
          </div>
        )}
        {!isUser && (
          <div className="ai-message-actions" style={{ display: 'flex', gap: '6px' }}>
            <button className={`ai-action-btn ${copied ? 'ai-action-btn--copied' : ''}`} onClick={() => copy(msg.content)} title="Copy response">
              {copied ? '✓' : '⧉'}
            </button>
            <button 
              className={`ai-action-btn ${isSpeaking ? 'ai-action-btn--speaking' : ''}`} 
              onClick={() => onSpeakToggle(msg.content, msgIndex)} 
              title={isSpeaking ? "Stop speaking" : "Speak response"}
              style={{
                color: isSpeaking ? 'var(--accent-cyan)' : 'var(--text-muted)',
                background: isSpeaking ? 'rgba(0, 229, 255, 0.08)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                borderRadius: '4px',
                padding: '4px 6px',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
            >
              {isSpeaking ? '⏸' : '🔊'}
            </button>
          </div>
        )}
      </div>
      {isUser && (
        <div className="ai-message-avatar ai-avatar-user">
          <span>U</span>
        </div>
      )}
    </div>
  );
}

/* ── Stats Bar ── */
function StatsBar({ messageCount }) {
  return (
    <div className="ai-stats-bar">
      <div className="ai-stat">
        <span className="ai-stat-icon">💬</span>
        <span>{messageCount} messages</span>
      </div>
      <div className="ai-stat-divider" />
      <div className="ai-stat">
        <span className="ai-stat-icon">🔥</span>
        <span>Groq AI</span>
      </div>
      <div className="ai-stat-divider" />
      <div className="ai-stat">
        <span className="ai-stat-dot" />
        <span>Online · Free tier</span>
      </div>
    </div>
  );
}

const DEFAULT_AI_WELCOME = [
  {
    role: 'assistant',
    content: `👋 Hey there! I'm **dsaflow.app AI** — your personal DSA tutor, powered by Groq.

I can help you with:
- 🧠 **Solving** any DSA problem with step-by-step explanations
- ⚡ **Explaining** algorithms, patterns, and data structures
- 🐛 **Debugging** your code and fixing edge cases
- 📊 **Analyzing** time & space complexity
- 🏆 **Preparing** for FAANG & placement interviews

Ask me anything about DSA — let's crack those placements! 🚀`,
  },
];

/* ── Main Component ── */
export default function DsaFlowAI() {
  const { checkNightOwlBadge } = useApp();
  const { user } = useAuth();
  const uid = user?.uid || null;

  useEffect(() => {
    checkNightOwlBadge();
  }, [checkNightOwlBadge]);

  const [messages, setMessages] = useState(() =>
    readScopedJson(STORAGE_KEYS.AI_HISTORY, uid, DEFAULT_AI_WELCOME)
  );
  const [customApiKey, setCustomApiKey] = useState(() =>
    readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, '')
  );
  const [tempKey, setTempKey] = useState(() =>
    readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, '')
  );
  const [isKeyActive, setIsKeyActive] = useState(() =>
    Boolean(readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, ''))
  );
  const [keyStatus, setKeyStatus] = useState({ state: 'idle', message: '' });
  const [dailyUsage, setDailyUsage] = useState(() => {
    const today = todayStr();
    const saved = readScopedJson(STORAGE_KEYS.AI_DAILY_USAGE, uid, null);
    if (saved && saved.dateKey === today && Number.isFinite(Number(saved.count))) {
      return { dateKey: today, count: Number(saved.count) };
    }
    return { dateKey: today, count: 0 };
  });

  // Switch isolated history, daily usage & custom key whenever authenticated UID changes
  useEffect(() => {
    setMessages(readScopedJson(STORAGE_KEYS.AI_HISTORY, uid, DEFAULT_AI_WELCOME));
    const scopedKey = readScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, '');
    setCustomApiKey(scopedKey);
    setTempKey(scopedKey);
    setIsKeyActive(Boolean(scopedKey));
    setKeyStatus({ state: 'idle', message: '' });
    const today = todayStr();
    const saved = readScopedJson(STORAGE_KEYS.AI_DAILY_USAGE, uid, null);
    setDailyUsage(
      saved && saved.dateKey === today && Number.isFinite(Number(saved.count))
        ? { dateKey: today, count: Number(saved.count) }
        : { dateKey: today, count: 0 }
    );
  }, [uid]);

  useEffect(() => {
    writeScopedJson(STORAGE_KEYS.AI_HISTORY, uid, messages);
  }, [messages, uid]);

  const recordDailyUsage = () => {
    const today = todayStr();
    setDailyUsage((prev) => {
      const nextCount = prev.dateKey === today ? prev.count + 1 : 1;
      const next = { dateKey: today, count: nextCount };
      writeScopedJson(STORAGE_KEYS.AI_DAILY_USAGE, uid, next);
      return next;
    });
  };

  const handleActivateKey = async () => {
    const key = tempKey.trim();
    if (!key) return;
    if (!key.startsWith('gsk_') || key.length < 20) {
      setKeyStatus({ state: 'error', message: 'Groq keys start with "gsk_". Copy the full key from console.groq.com.' });
      return;
    }

    setKeyStatus({ state: 'verifying', message: 'Verifying key with Groq…' });
    try {
      const res = await apiFetch('/api/ai-chat', {
        method: 'POST',
        body: JSON.stringify({ action: 'verify_key', customApiKey: key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        setKeyStatus({ state: 'error', message: data.error || 'Could not verify this key.' });
        return;
      }
      setCustomApiKey(key);
      setIsKeyActive(true);
      writeScopedString(STORAGE_KEYS.AI_CUSTOM_KEY, uid, key);
      setKeyStatus({
        state: 'success',
        message: `Verified (${data.modelCount || 'multiple'} models available).`,
      });
    } catch (err) {
      setKeyStatus({ state: 'error', message: `Verification failed: ${err.message}` });
    }
  };

  const handleDeactivateKey = () => {
    setCustomApiKey('');
    setTempKey('');
    setIsKeyActive(false);
    setKeyStatus({ state: 'idle', message: '' });
    removeScopedKey(STORAGE_KEYS.AI_CUSTOM_KEY, uid);
  };

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mockMode, setMockMode] = useState(false); // Mock interview mode
  const [tutorMode, setTutorMode] = useState('tutor');
  const [mockScore, setMockScore] = useState(null);
  
  // Speech States
  const [autoSpeak, setAutoSpeak] = useState(() => {
    return localStorage.getItem('dsaflow_ai_autospeak') === 'true';
  });
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(null);
  const recognitionRef = useRef(null);

  // Sync autoSpeak to localStorage
  useEffect(() => {
    localStorage.setItem('dsaflow_ai_autospeak', autoSpeak);
  }, [autoSpeak]);

  // Clean text for text-to-speech to omit long markdown elements like code blocks
  const cleanTextForSpeech = (text) => {
    return text
      .replace(/```[\s\S]*?```/g, '[Code block omitted]')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/#[#\s\w]+/g, ''); // strip headers
  };

  const toggleSpeakMessage = (text, index) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (speakingMsgId === index) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    } else {
      window.speechSynthesis.cancel();
      const cleaned = cleanTextForSpeech(text);
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.onend = () => setSpeakingMsgId(null);
      utterance.onerror = () => setSpeakingMsgId(null);
      setSpeakingMsgId(index);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Configure Speech Recognition
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  useEffect(() => {
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
      };

      rec.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Cancel speech before recording to avoid audio feedback
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      recognitionRef.current.start();
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (!inputRef.current) return;
    inputRef.current.style.height = 'auto';
    inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 160) + 'px';
  }, [input]);

  const startMockInterview = () => {
    window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    setMockMode(true);
    setMockScore(null);
    
    const initialText = `🎯 **Mock Interview Started!**\n\nI'll act as your technical interviewer. I'll ask you DSA questions one at a time, evaluate your answers, and give you a score.\n\nLet's begin!\n\n---\n\n**Question 1:** Explain the Two Sum problem. What is your approach and what's the time complexity of your optimal solution?\n\n*(Type your answer below — be as detailed as you would in a real interview.)*`;
    
    setMessages([
      {
        role: 'assistant',
        content: initialText
      }
    ]);

    if (autoSpeak) {
      setTimeout(() => {
        toggleSpeakMessage(initialText, 0);
      }, 100);
    }
  };

  const endMockInterview = () => {
    window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    setMockMode(false);
    setMessages([{
      role: 'assistant',
      content: `👋 Mock interview ended! Here's what to remember:\n- Always clarify constraints before coding\n- State your approach before writing code\n- Analyze time & space complexity\n- Think about edge cases\n\nKeep practicing! 🚀`
    }]);
  };

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;

    // Stop speaking when user submits a message
    window.speechSynthesis.cancel();
    setSpeakingMsgId(null);

    setInput('');
    const newMessages = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const historyToSend = newMessages.slice(-20).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }));

      let replyText = '';

      const res = await apiFetch('/api/ai-chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: historyToSend,
          mode: mockMode ? 'mock_interview' : tutorMode,
          customApiKey: customApiKey.trim() || undefined,
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get response from AI.');
      replyText = data.reply;
      if (!isKeyActive) recordDailyUsage();
      
      const nextIndex = newMessages.length;
      setMessages(prev => [...prev, { role: 'assistant', content: replyText }]);
      
      if (autoSpeak) {
        // Delay speaking slightly so the UI updates
        setTimeout(() => {
          toggleSpeakMessage(replyText, nextIndex);
        }, 100);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ **Error:** ${err.message}\n\nPlease check your connection and try again.`
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    setMessages([{
      role: 'assistant',
      content: `👋 Chat cleared! Ready for your next DSA question. What would you like to explore?`
    }]);
  };

  const today = todayStr();
  const userMsgCount = dailyUsage.dateKey === today ? dailyUsage.count : 0;
  const isLimitReached = userMsgCount >= 10 && !isKeyActive;

  return (
    <div className="aipage-root">
      {/* Ambient Background */}
      <div className="aipage-ambient">
        <div className="aipage-orb aipage-orb--1" />
        <div className="aipage-orb aipage-orb--2" />
        <div className="aipage-orb aipage-orb--3" />
      </div>

      {/* Sidebar Overlay for mobile */}
      {sidebarOpen && <div className="aipage-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* ── Sidebar ── */}
      <div className={`aipage-sidebar ${sidebarOpen ? 'aipage-sidebar--open' : ''}`} role="complementary" aria-label="AI Tutor controls">
        <div className="aisidebar-brand">
          <div className="aisidebar-logo">✦</div>
          <div>
            <div className="aisidebar-title">dsaflow.app AI</div>
            <div className="aisidebar-subtitle">DSA Tutor</div>
          </div>
        </div>

        <div className="aisidebar-section-label">Capabilities</div>
        {[
          { icon: '🧠', label: 'Algorithm Explanations', desc: 'Step-by-step breakdowns' },
          { icon: '💻', label: 'Code Generation', desc: 'Multi-language solutions' },
          { icon: '🐛', label: 'Debug Assistant', desc: 'Find & fix edge cases' },
          { icon: '📊', label: 'Complexity Analysis', desc: 'Big-O space & time' },
          { icon: '🗺️', label: 'Pattern Recognition', desc: 'Sliding window, DP, etc.' },
          { icon: '🏆', label: 'Interview Prep', desc: 'FAANG & placement focus' },
        ].map((cap, i) => (
          <div key={i} className="aisidebar-cap">
            <span className="aisidebar-cap-icon">{cap.icon}</span>
            <div>
              <div className="aisidebar-cap-label">{cap.label}</div>
              <div className="aisidebar-cap-desc">{cap.desc}</div>
            </div>
          </div>
        ))}

        {!isKeyActive && (
          <div className="aisidebar-model-card">
            <div className="aisidebar-model-badge">AI Model</div>
            <div className="aisidebar-model-name">Groq AI</div>
            <div className="aisidebar-model-meta">Powered by Groq API</div>
            <div className="aisidebar-model-bar">
              <div className="aisidebar-model-fill" style={{ width: `${Math.min((userMsgCount / 10) * 100, 100)}%` }} />
            </div>
            <div className="aisidebar-model-count">{userMsgCount} / 10 today</div>
          </div>
        )}

        {/* Bring Your Own Key Widget */}
        <div className="aisidebar-byok-card">
          <div className="byok-header">
            {isKeyActive ? '⚡ Groq Unlimited Active' : '🚀 Unlock Unlimited AI'}
          </div>
          
          {isKeyActive ? (
            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <div className="byok-desc" style={{ color: 'var(--accent-green)', fontWeight: '500', marginBottom: '12px' }}>
                {keyStatus.state === 'success' ? `✅ ${keyStatus.message}` : '🎉 Custom Groq key is active. Enjoy unlimited requests!'}
              </div>
              <div style={{ fontSize: '0.82rem', fontFamily: 'monospace', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '6px', color: 'var(--text-muted)', marginBottom: '14px', wordBreak: 'break-all' }}>
                {customApiKey.slice(0, 8)}••••••••••••••••
              </div>
              <button 
                className="btn btn-secondary" 
                style={{ width: '100%', padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={handleDeactivateKey}
              >
                Deactivate / Change Key
              </button>
            </div>
          ) : (
            <>
              <div className="byok-desc">
                Enter your own Groq API key below to continue chatting for free and unlock unlimited requests.
              </div>
              <input 
                type="password" 
                className="byok-input" 
                placeholder="Paste gsk_..." 
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                style={{ marginBottom: '10px' }}
              />
              
              {tempKey.trim().length > 0 && (
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px 12px', fontSize: '0.85rem' }}
                  onClick={handleActivateKey}
                  disabled={keyStatus.state === 'verifying'}
                >
                  {keyStatus.state === 'verifying' ? 'Verifying…' : '🚀 Verify & Activate Key'}
                </button>
              )}

              {keyStatus.state === 'error' && (
                <div style={{ fontSize: '0.76rem', color: 'var(--accent-rose)', background: 'rgba(224,92,92,0.1)', border: '1px solid rgba(224,92,92,0.3)', borderRadius: '8px', padding: '7px 10px', marginBottom: '10px', lineHeight: 1.4 }}>
                  {keyStatus.message}
                </div>
              )}

              <div className="byok-footer">
                Stored securely in your browser. <br/>
                <a href="https://console.groq.com" target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cyan)' }}>Get a free key here</a>
              </div>
            </>
          )}
        </div>

        <button className="aisidebar-clear-btn" onClick={clearChat}>
          🗑️ Clear Conversation
        </button>

        {/* Mock Interview Button */}
        {!mockMode ? (
          <button
            className="btn btn-accent"
            style={{ margin: '8px 0 0', width: '100%', fontSize: '0.85rem', padding: '10px' }}
            onClick={startMockInterview}
          >
            🎯 Start Mock Interview
          </button>
        ) : (
          <button
            className="btn btn-secondary"
            style={{ margin: '8px 0 0', width: '100%', fontSize: '0.85rem', padding: '10px', borderColor: 'rgba(244,63,94,0.4)', color: '#f43f5e' }}
            onClick={endMockInterview}
          >
            ⏹ End Mock Interview
          </button>
        )}
      </div>

      {/* ── Main Chat Panel ── */}
      <section className="aipage-main" aria-label="AI Tutor conversation">

        {/* ── Top Header Bar ── */}
        <div className="ai-topbar">
          <button className="ai-topbar-menu" onClick={() => setSidebarOpen(s => !s)} title="Toggle sidebar">
            ☰
          </button>
          <div className="ai-topbar-center">
            <div className="ai-topbar-avatar">✦</div>
            <div>
              <div className="ai-topbar-name">dsaflow.app AI</div>
              <div className="ai-topbar-status">
                <span className="ai-status-dot" />
                Online · Groq AI
              </div>
            </div>
          </div>
          <button 
            className={`ai-topbar-speak ${autoSpeak ? 'active' : ''}`} 
            onClick={() => setAutoSpeak(s => !s)} 
            title={autoSpeak ? "Auto-speak active (Click to mute)" : "Auto-speak muted (Click to activate)"}
            style={{
              background: 'transparent',
              border: 'none',
              color: autoSpeak ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              fontSize: '1.2rem',
              cursor: 'pointer',
              padding: '6px',
              marginRight: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              transition: 'all 0.2s'
            }}
          >
            {autoSpeak ? '🔊' : '🔇'}
          </button>
          <button className="ai-topbar-clear" onClick={clearChat} title="Clear chat">
            🗑️
          </button>
        </div>

        {/* ── One-Click Tutor Personality Mode Strip ── */}
        {!mockMode && (
          <div className="ai-mode-strip" role="tablist" aria-label="AI Tutor Mode">
            {AI_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={tutorMode === m.id}
                className={`ai-mode-pill${tutorMode === m.id ? ' is-active' : ''}`}
                onClick={() => setTutorMode(m.id)}
                title={m.desc}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}

        {/* ── Scrollable Conversation Stage ── */}
        <div className="ai-scroll-stage">
          <div className="ai-scroll-inner">
            {/* ── Welcome Banner (shows only at start) ── */}
            {messages.length <= 1 && !mockMode && (
              <div className="ai-welcome-banner">
                <div className="ai-welcome-glyph">✦</div>
                <h2 className="ai-welcome-heading">Your Personal DSA Tutor</h2>
                <p className="ai-welcome-sub">Powered by Groq · Algorithms, data structures &amp; placement prep</p>
                <StatsBar messageCount={messages.length} />
              </div>
            )}
            {mockMode && (
              <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.28)', borderRadius: '12px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>🎯</span>
                <div>
                  <p style={{ margin: 0, fontSize: '0.84rem', fontWeight: 700, color: '#f87171' }}>Mock Interview Mode Active</p>
                  <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--text-secondary)' }}>Answer questions as if in a real interview. AI will score each response.</p>
                </div>
              </div>
            )}

            {/* ── Category Tabs + Suggestions (only at start) ── */}
            {messages.length <= 1 && (
              <div className="ai-prompt-section">
                <div className="ai-category-tabs">
                  {PROMPT_CATEGORIES.map((cat, i) => (
                    <button
                      key={i}
                      className={`ai-cat-tab ai-cat-tab--${cat.color} ${activeCategory === i ? 'ai-cat-tab--active' : ''}`}
                      onClick={() => setActiveCategory(i)}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>
                <div className="ai-suggestions-grid">
                  {PROMPT_CATEGORIES[activeCategory].prompts.map((prompt, i) => (
                    <button
                      key={i}
                      className={`ai-suggestion-chip ai-suggestion-chip--${PROMPT_CATEGORIES[activeCategory].color}`}
                      onClick={() => sendMessage(prompt)}
                    >
                      <span className="ai-chip-arrow">→</span>
                      <span>{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Messages ── */}
            <div className="ai-chat-messages" ref={messagesRef}>
              {messages.map((msg, i) => (
                <MessageBubble
                  key={i}
                  msg={msg}
                  msgIndex={i}
                  speakingMsgId={speakingMsgId}
                  onSpeakToggle={toggleSpeakMessage}
                />
              ))}
              {loading && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>
          </div>
        </div>

        {/* ── Input Area ── */}
        <div className="ai-input-area">
          <div className="ai-input-wrapper">
            <div className="ai-input-inner">
              <textarea
                ref={inputRef}
                className="ai-input-textarea"
                placeholder={isLimitReached ? "Daily limit reached. Add your API key in the sidebar to continue." : "Ask about any DSA topic, problem, or algorithm…"}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={loading || isLimitReached}
              />
            </div>
            <div className="ai-input-actions">
              <div className="ai-input-char-count">{input.length > 0 ? `${input.length} chars` : ''}</div>
              {SpeechRecognition && (
                <button
                  className={`ai-mic-btn ${isListening ? 'ai-mic-btn--listening' : ''}`}
                  onClick={toggleListening}
                  disabled={loading || isLimitReached}
                  title={isListening ? "Listening... Click to stop" : "Start Voice Input"}
                  style={{
                    background: isListening ? 'rgba(244, 63, 94, 0.15)' : 'transparent',
                    border: 'none',
                    color: isListening ? '#f43f5e' : 'var(--text-secondary)',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    marginRight: '8px',
                    transition: 'all 0.3s ease',
                    boxShadow: isListening ? '0 0 10px rgba(244, 63, 94, 0.4)' : 'none'
                  }}
                >
                  {isListening ? '🛑' : '🎤'}
                </button>
              )}
              <button
                className={`ai-send-btn ${(!input.trim() || loading || isLimitReached) ? 'ai-send-btn--disabled' : 'ai-send-btn--active'}`}
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading || isLimitReached}
                title="Send message (Enter)"
              >
                {loading ? (
                  <span className="ai-send-spinner" />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
          <div className="ai-input-footer">
            <span>⏎ Enter to send · Shift+Enter for new line</span>
            <span>Specialized in DSA · algorithms · placement prep</span>
          </div>
        </div>
      </section>
    </div>
  );
}
