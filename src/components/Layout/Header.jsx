import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { curriculum } from '../../../modules/learning/content_a2z';
import { openRazorpayCheckout } from '../../../modules/payment/payment';
import BrandLogo from './BrandLogo';
import LangLogo, { LANGUAGE_META, SUPPORTED_LANGUAGES } from './LangLogo';

// Desktop nav link component
function HeaderNavLink({ to, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => isActive ? 'header-nav-link active' : 'header-nav-link'}
    >
      {label}
    </NavLink>
  );
}

export default function Header() {
  const { user, trial, logout, payAndUnlock, refreshTrial } = useAuth();
  const { appState, updateAppState, mobileMenuOpen, setMobileMenuOpen } = useApp();
  const navigate = useNavigate();
  
  const [langOpen, setLangOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('dsaflow_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    return saved;
  });
  
  // Search state
  const [searchVal, setSearchVal] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  
  // Countdown Timer state
  const [timeLeft, setTimeLeft] = useState(0);

  const langRef = useRef(null);
  const avatarRef = useRef(null);
  const searchRef = useRef(null);
  const moreRef = useRef(null);

  // Sync trial duration on change
  useEffect(() => {
    if (trial && trial.isActive && !trial.isPaid) {
      const initId = setTimeout(() => setTimeLeft(trial.remaining), 0);
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1000) {
            clearInterval(timer);
            refreshTrial();
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);
      return () => {
        clearTimeout(initId);
        clearInterval(timer);
      };
    }
  }, [trial]);

  // Click outside handlers
  useEffect(() => {
    function handleClickOutside(event) {
      if (langRef.current && !langRef.current.contains(event.target)) setLangOpen(false);
      if (avatarRef.current && !avatarRef.current.contains(event.target)) setAvatarOpen(false);
      if (searchRef.current && !searchRef.current.contains(event.target)) setDropdownVisible(false);
      if (moreRef.current && !moreRef.current.contains(event.target)) setMoreOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search logic
  const handleSearchChange = (e) => {
    const q = e.target.value;
    setSearchVal(q);
    const queryClean = q.replace(/\s+/g, '').toLowerCase();
    
    if (queryClean.length < 2) {
      setSearchResults([]);
      setDropdownVisible(false);
      return;
    }
    
    const results = curriculum.filter(t => {
      const titleClean = (t.title || '').replace(/\s+/g, '').toLowerCase();
      const categoryClean = (t.category || '').replace(/\s+/g, '').toLowerCase();
      const summaryClean = (t.summary || '').replace(/\s+/g, '').toLowerCase();
      return titleClean.includes(queryClean) || 
             categoryClean.includes(queryClean) || 
             summaryClean.includes(queryClean);
    }).slice(0, 6);
    
    setSearchResults(results);
    setDropdownVisible(true);
  };

  const handleResultClick = (lessonId) => {
    setSearchVal('');
    setDropdownVisible(false);
    updateAppState({ activeLessonId: lessonId });
    navigate('/learn');
  };

  // Payment triggers
  const handleUpgrade = async () => {
    try {
      const paymentId = await openRazorpayCheckout(user);
      await payAndUnlock(paymentId);
    } catch (err) {
      alert(err.message || 'Payment cancelled.');
    }
  };

  // Theme toggle
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('dsaflow_theme', nextTheme);
  };

  const formatCountdown = (ms) => {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  };

  const currentLangMeta = LANGUAGE_META[appState.selectedLanguage] || LANGUAGE_META.javascript;
  const doneCount = appState.completedLessons.length;
  const progressPercent = curriculum.length ? Math.round((doneCount / curriculum.length) * 100) : 0;
  const displayName = appState.leaderboardName?.trim() || user?.name || 'Developer';
  const avatarInitial = displayName ? displayName[0].toUpperCase() : 'U';
  const avatarAccent = appState.avatarAccent || 'amber';
  const isPaid = Boolean(trial?.isPaid);

  return (
    <header>
      {/* LEFT: Hamburger + Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <button
          className="mobile-hamburger-btn"
          onClick={(e) => {
            e.stopPropagation();
            setMobileMenuOpen(!mobileMenuOpen);
          }}
          title="Open menu"
          aria-label="Open navigation menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="logo" onClick={() => navigate('/')}>
          <BrandLogo size={26} />
        </div>
      </div>

      {/* CENTER: Desktop Nav Links (all 14 routes reachable via primary tabs + More menu) */}
      <nav className="header-nav" aria-label="Primary navigation">
        <HeaderNavLink to="/" label="Dashboard" end />
        <HeaderNavLink to="/roadmap" label="Roadmap" />
        <HeaderNavLink to="/learn" label="Learn" />
        <HeaderNavLink to="/patterns" label="Patterns" />
        <HeaderNavLink to="/visualizer" label="Visualizer" />
        <HeaderNavLink to="/arena" label="Arena" />
        <HeaderNavLink to="/ide" label="IDE" />
        <HeaderNavLink to="/ai" label="AI Tutor" />
        <div ref={moreRef} className="header-more-wrapper">
          <button
            type="button"
            className={`header-nav-link ${moreOpen ? 'active' : ''}`}
            onClick={() => setMoreOpen((o) => !o)}
            aria-expanded={moreOpen}
          >
            More ▾
          </button>
          {moreOpen && (
            <div className="header-more-dropdown" onClick={() => setMoreOpen(false)}>
              <NavLink to="/placement" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>🧭 Placement Test</NavLink>
              <NavLink to="/revisions" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>🔁 Revisions &amp; Journal</NavLink>
              <NavLink to="/step-through" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>🎯 Predict Step-Through</NavLink>
              <NavLink to="/mock-round" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>⏱ Timed Mock Round</NavLink>
              <NavLink to="/speedrun" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>⚡ Pattern Speedrun</NavLink>
              <NavLink to="/battle" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>⚔️ Complexity Battle</NavLink>
              <NavLink to="/quiz" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>✅ Mock Quiz</NavLink>
              <NavLink to="/duels" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>🎮 1v1 Duels</NavLink>
              <NavLink to="/planner" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>📅 Study Planner</NavLink>
              <NavLink to="/leaderboard" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>🏆 Leaderboard</NavLink>
              <NavLink to="/platforms" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>🌐 Platforms</NavLink>
              <NavLink to="/support" className={({ isActive }) => isActive ? 'header-more-item active' : 'header-more-item'}>🛟 Support</NavLink>
            </div>
          )}
        </div>
      </nav>

      {/* Global Search */}
      <div ref={searchRef} className="global-search-wrapper">
        <div className="global-search">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search..."
            value={searchVal}
            onChange={handleSearchChange}
            onFocus={() => { if (searchVal.trim().length >= 2) setDropdownVisible(true); }}
            autoComplete="off"
          />
          <button
            type="button"
            className="header-cmdk-trigger"
            onClick={() => window.dispatchEvent(new Event('dsaflow:open-cmdk'))}
            title="Open Command Palette (Ctrl+K)"
          >
            Ctrl K
          </button>
        </div>
        {dropdownVisible && searchResults.length > 0 && (
          <div className="search-results-dropdown visible">
            {searchResults.map(t => (
              <div key={t.id} className="search-result-item" onClick={() => handleResultClick(t.id)}>
                <span style={{ fontSize: '1.2rem' }}>{t.icon}</span>
                <div>
                  <div className="search-result-title">{t.title}</div>
                  <div className="search-result-category">{t.category} • {t.difficulty}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Actions */}
      <div className="header-right">
        {/* Trial timer countdown */}
        {trial && trial.isActive && !trial.isPaid && (
          <div className="trial-timer-pill" title="Limited-time 80% launch discount: ₹499 → ₹99 lifetime">
            <span>⏰</span>
            <span>{formatCountdown(timeLeft)}</span>
            <button className="upgrade-inline-btn" onClick={handleUpgrade}>
              Upgrade <span className="upgrade-strike">₹499</span> <strong>₹99</strong>
            </button>
          </div>
        )}

        {/* Overall Progress */}
        <div className="progress-pill">
          <span>Progress:</span>
          <span className="progress-val">{progressPercent}%</span>
        </div>

        {/* Language Picker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className="practice-in-label">Practice in</span>
          <div
            ref={langRef}
            className={`lang-selector-pill ${langOpen ? 'open' : ''}`}
            onClick={() => setLangOpen(!langOpen)}
            role="button"
            tabIndex={0}
            aria-haspopup="listbox"
            aria-expanded={langOpen}
            aria-label={`Practice language: ${currentLangMeta.name}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLangOpen((o) => !o);
              } else if (e.key === 'Escape') {
                setLangOpen(false);
              }
            }}
          >
            <LangLogo lang={currentLangMeta.id} size={17} />
            <span className="lang-pill-label">{currentLangMeta.short}</span>
            <svg className="lang-pill-chevron" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
            <div className="lang-dropdown" role="listbox" aria-label="Choose practice language">
              <div className="lang-dd-header">Default Language</div>
              {SUPPORTED_LANGUAGES.map(lang => {
                const meta = LANGUAGE_META[lang];
                const isActive = appState.selectedLanguage === lang;
                return (
                  <button
                    type="button"
                    key={lang}
                    role="option"
                    aria-selected={isActive}
                    className={`lang-option ${isActive ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      updateAppState({ selectedLanguage: lang });
                      setLangOpen(false);
                    }}
                  >
                    <span className="lang-option-icon">
                      <LangLogo lang={lang} size={20} />
                    </span>
                    <span className="lang-option-text">
                      <strong>{meta.name}</strong>
                      <small>{meta.tagline}</small>
                    </span>
                    {isActive && (
                      <svg className="lang-option-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Theme Toggle */}
        <button className="theme-toggle-btn" title="Toggle theme" onClick={toggleTheme}>
          {theme === 'dark' ? '🌙' : '☀️'}
        </button>

        {/* User Avatar */}
        <div
          ref={avatarRef}
          className={`user-avatar-pill accent-${avatarAccent} ${avatarOpen ? 'open' : ''}`}
          onClick={() => setAvatarOpen(!avatarOpen)}
          role="button"
          tabIndex={0}
          aria-haspopup="menu"
          aria-expanded={avatarOpen}
          aria-label="Account menu"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setAvatarOpen((o) => !o);
            } else if (e.key === 'Escape') {
              setAvatarOpen(false);
            }
          }}
        >
          <span id="user-initial">{avatarInitial}</span>
          <div className="user-dropdown" role="menu" onClick={(e) => e.stopPropagation()}>
            <div className="user-dd-head">
              <div className={`user-dd-avatar accent-${avatarAccent}`}>{avatarInitial}</div>
              <div className="user-info">
                <strong>{displayName}</strong>
                <small>{user?.email || ''}</small>
                <span className={`user-plan-chip ${(isPaid || trial?.isFreeTier) ? 'is-pro' : 'is-trial'}`}>
                  {isPaid ? '● Lifetime Pro' : trial?.isFreeTier ? '● Free Tier' : '● Free Trial'}
                </span>
              </div>
            </div>
            <div className="user-dd-stats">
              <div>
                <strong>{doneCount}/{curriculum.length}</strong>
                <span>Modules</span>
              </div>
              <div>
                <strong>{appState.dayStreak || 1}d</strong>
                <span>Streak</span>
              </div>
              <div>
                <LangLogo lang={currentLangMeta.id} size={15} />
                <span>{currentLangMeta.short}</span>
              </div>
            </div>
            <div className="user-dd-list">
              <button
                type="button"
                className="user-dd-item"
                role="menuitem"
                onClick={() => { setAvatarOpen(false); navigate('/profile'); }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c1.6-4 5-6 8-6s6.4 2 8 6" /></svg>
                <span>My Profile</span>
              </button>
              <button
                type="button"
                className="user-dd-item"
                role="menuitem"
                onClick={() => { setAvatarOpen(false); navigate('/revisions'); }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>
                <span>Revisions &amp; Journal</span>
              </button>
              <button
                type="button"
                className="user-dd-item"
                role="menuitem"
                onClick={() => { setAvatarOpen(false); navigate('/planner'); }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                <span>Study Planner</span>
              </button>
              <button
                type="button"
                className="user-dd-item"
                role="menuitem"
                onClick={() => { setAvatarOpen(false); navigate('/support'); }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                <span>Support</span>
              </button>
            </div>
            <div className="user-dd-sep" />
            <button
              type="button"
              className="user-dd-item is-danger"
              role="menuitem"
              onClick={() => { setAvatarOpen(false); logout(); }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
