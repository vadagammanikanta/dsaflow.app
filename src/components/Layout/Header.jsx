import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { curriculum } from '../../../modules/learning/content_a2z';
import { openRazorpayCheckout } from '../../../modules/payment/payment';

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

  const labelsMap = { javascript: 'JS', cpp: 'C++', java: 'Java', python: 'Py' };
  const doneCount = appState.completedLessons.length;
  const progressPercent = curriculum.length ? Math.round((doneCount / curriculum.length) * 100) : 0;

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
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span>dsaflow.app</span>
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
          >
            <span>{labelsMap[appState.selectedLanguage] || appState.selectedLanguage}</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="m6 9 6 6 6-6" />
            </svg>
            <div className="lang-dropdown">
              {Object.keys(labelsMap).map(lang => (
                <div
                  key={lang}
                  className={`lang-option ${appState.selectedLanguage === lang ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateAppState({ selectedLanguage: lang });
                    setLangOpen(false);
                  }}
                >
                  {lang === 'javascript' ? '⚡ JavaScript' : lang === 'cpp' ? '⚙️ C++' : lang === 'java' ? '☕ Java' : '🐍 Python'}
                </div>
              ))}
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
          className={`user-avatar-pill ${avatarOpen ? 'open' : ''}`}
          onClick={() => setAvatarOpen(!avatarOpen)}
        >
          <span id="user-initial">{user && user.name ? user.name[0].toUpperCase() : 'U'}</span>
          <div className="user-dropdown">
            <div className="user-info">
              <strong>{user?.name || 'User'}</strong>
              <small>{user?.email || ''}</small>
            </div>
            <div className="user-dd-item" onClick={logout}>
              🚪 Sign Out
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
