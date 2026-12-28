import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../Layout/BrandLogo';

const PREVIEW_ARR = [3, 8, 5, 11, 7, 13, 6, 4];

const FEATURE_GROUPS = [
  {
    eyebrow: '01 · NEVER GET LOST',
    title: 'Clear direction from day one',
    items: [
      { title: '7-Phase Living Skill Map', desc: '42 structured modules across JS, C++, Java & Python. Nodes light up with mastery and gently fade when spaced revision is due.' },
      { title: 'Daily Mission + Focus Mode', desc: 'Every day gives you 1 concept, 3 hinted problems, and 1 revision. Toggle Focus Mode to hide everything except your top 3 tasks.' },
      { title: 'Optional 10-Min Placement Test', desc: 'Skip what you already know with an 8-question diagnostic that picks your exact starting module without locking any content.' },
      { title: 'Command Palette (Ctrl + K)', desc: 'Jump instantaneously to any of the 42 modules, Arena problems, AI Tutor, speedrun games, or theme toggle from anywhere.' },
    ],
  },
  {
    eyebrow: '02 · PRACTICE & UNBLOCK',
    title: 'Solve real problems without getting stuck for hours',
    items: [
      { title: '31 Offline 4-Step Stuck? Hints', desc: 'Pick your blocker (Question, Approach, Code, or Bug) and unlock hints step-by-step: Nudge → Pattern → Pseudocode → Solution.' },
      { title: '26 Coding Patterns + Blind Guess', desc: '209 curated interview problems grouped by pattern. Turn on Guess the Pattern to hide topic labels and train instant recognition.' },
      { title: 'Coding Arena (Hidden Server Judging)', desc: 'Write C++, Java, Python, or JavaScript and judge against both public and hidden test cases via an isolated external sandbox.' },
      { title: 'Online Multi-Language IDE', desc: 'Scratchpad compiler with custom stdin, syntax highlighting, and built-in complexity analysis right inside the browser.' },
    ],
  },
  {
    eyebrow: '03 · MAKE IT STICK',
    title: 'Retain patterns instead of re-learning them every month',
    items: [
      { title: 'Think Before You Code', desc: 'Write your approach in plain English or Hinglish before coding — saved privately per problem inside the Arena.' },
      { title: 'Spaced Revision & Mistake Journal', desc: 'Automatic 1d → 3d → 7d → 14d → 30d review scheduler plus a root-cause bug journal tagged by Edge Case, Wrong Pattern, TLE, or Off-by-One.' },
      { title: 'Guilt-Free Comeback Mode', desc: 'Missed a few days? Welcome back with zero broken-streak guilt, best streak safely saved, and a calm 1-small-win mission.' },
      { title: 'Company Sprint Planner', desc: 'Enter your placement date, daily free minutes (30–240 min), and target companies to build a realistic non-overloaded schedule.' },
    ],
  },
  {
    eyebrow: '04 · VISUALIZE & SIMULATE',
    title: 'See every pointer, beat TLE, and practice explaining',
    items: [
      { title: '3D Memory & Pointer Visualizer', desc: 'Inspect stack frames, heap nodes, linked lists, trees, and AVL balancing interactively in 3D alongside synchronized code.' },
      { title: 'Predict-the-Next-Step Traces', desc: 'Interactive step-through for Sliding Window, Two Pointers, and Recursion stacks that pauses so you predict before revealing.' },
      { title: 'Groq AI Tutor (5 Modes)', desc: 'One-click switch between Full Tutor, 2 AM Intuition (No Code), Socratic Hints, Surgical Bug Diff, and Strict Mock Interviewer.' },
      { title: '60s Pattern Speedrun + X-Ray', desc: 'Spot interview patterns under a 60-second clock. Toggle X-Ray Keywords to highlight exact trigger phrases and share your score.' },
      { title: 'Complexity Boss Fight & Brute → Best', desc: 'Race O(N²), O(N log N), O(N), and O(log N) against a realistic 10⁸ ops/sec budget and unlock optimization tiers step-by-step.' },
      { title: 'Break My Code + Ghost Race', desc: 'Load edge cases (duplicates, negatives, empty input), trace a small failing counterexample, and race your own past solving time.' },
      { title: 'Timed Mock Rounds + Explain Step', desc: '15 / 25 / 45-min timed rounds with labels hidden, ending with an Explain Your Solution rubric and optional AI interviewer scoring.' },
      { title: 'Honest Readiness & Consistency Board', desc: 'Self-tested score built strictly from unassisted solves (no hints opened) and real week-over-week progress — zero fake rankings.' },
    ],
  },
];

export default function AuthGate() {
  const { login, loginWithToken } = useAuth();

  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'signup' | 'forgot_password'
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');

  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const [showForgotOtpScreen, setShowForgotOtpScreen] = useState(false);
  const [forgotOtpCode, setForgotOtpCode] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Interactive hero preview window (no fake users)
  const [winStart, setWinStart] = useState(2);
  const winEnd = Math.min(PREVIEW_ARR.length - 1, winStart + 2);
  const winSum = PREVIEW_ARR.slice(winStart, winEnd + 1).reduce((a, b) => a + b, 0);

  const scrollToAuth = (tab) => {
    if (tab) {
      setAuthTab(tab);
      setAuthError('');
      setForgotSuccess('');
    }
    const el = document.getElementById('auth-panel');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      await login({ email: signInEmail, password: signInPassword });
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (!showOtpScreen) {
        const res = await fetch('/api/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: signUpEmail, purpose: 'signup' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to send verification code.');
        setShowOtpScreen(true);
      } else {
        const res = await fetch('/api/verify-otp-signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: signUpEmail,
            otp: otpCode,
            password: signUpPassword,
            name: signUpName,
            phone: signUpPhone,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to verify code.');
        await loginWithToken(data.token);
      }
    } catch (err) {
      setAuthError(err.message || 'Registration failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setForgotSuccess('');
    setAuthLoading(true);
    try {
      if (!showForgotOtpScreen) {
        const res = await fetch('/api/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: forgotEmail, purpose: 'password_reset' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to send recovery code.');
        setShowForgotOtpScreen(true);
        setForgotSuccess('Verification code sent to your email.');
      } else {
        const res = await fetch('/api/reset-password-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: forgotEmail,
            otp: forgotOtpCode,
            newPassword: forgotNewPassword,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to verify code.');
        setForgotSuccess('Password reset successfully! Logging you in...');
        if (data.token) {
          await loginWithToken(data.token);
        } else {
          setAuthTab('signin');
          setShowForgotOtpScreen(false);
        }
      }
    } catch (err) {
      setAuthError(err.message || 'Failed to reset password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const renderPasswordToggle = () => (
    <button
      type="button"
      className="password-toggle-btn"
      onClick={() => setShowPassword((s) => !s)}
      title={showPassword ? 'Hide Password' : 'Show Password'}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
    >
      {showPassword ? 'Hide' : 'Show'}
    </button>
  );

  return (
    <div className="landing-root">
      <div className="landing-bg-glow" aria-hidden="true" />
      <div className="landing-bg-grid" aria-hidden="true" />

      {/* Top Navigation */}
      <nav className="landing-nav" aria-label="Landing navigation">
        <a href="#top" className="landing-brand">
          <BrandLogo size={28} />
        </a>
        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Free Tier</a>
          <a href="https://github.com/vadagammanikanta/dsaflow.app#readme" target="_blank" rel="noopener noreferrer">GitHub Docs ↗</a>
        </div>
        <div className="landing-nav-cta">
          <button type="button" className="btn btn-ghost" onClick={() => scrollToAuth('signin')}>Sign In</button>
          <button type="button" className="btn btn-primary" onClick={() => scrollToAuth('signup')}>
            Start Free →
          </button>
        </div>
      </nav>

      {/* Main Split Hero + Auth Card */}
      <section className="landing-hero" id="top">
        <div className="landing-hero-copy">
          <div className="landing-pill-row">
            <span className="landing-pill-live">
              <i /> <strong>Free Tier Open</strong> · Full Access to All Features
            </span>
            <span className="landing-pill-sub">Don&apos;t just solve. See through it.</span>
          </div>

          <h1 className="landing-h1">
            Every coder starts stuck.
            <span className="hero-gradient-animated"> Not every coder stays there.</span>
          </h1>

          <p className="landing-lead">
            <strong>Stop collecting problems. Start cracking them.</strong> dsaflow.app brings a 7-phase Living Skill Map, 42 interactive lessons, 26 coding patterns, 31 offline 4-step hints, a 3D memory visualizer, a server-judged Coding Arena, Groq AI Tutor, spaced revision, and timed mock rounds into one fast workspace.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', margin: '18px 0 20px' }}>
            <button type="button" className="btn btn-primary" onClick={() => scrollToAuth('signup')}>
              Start Learning Free (₹0) →
            </button>
            <a
              href="https://github.com/vadagammanikanta/dsaflow.app#readme"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
              </svg>
              <span>GitHub Docs</span>
            </a>
            <a
              href="https://github.com/vadagammanikanta/dsaflow.app#architecture-overview"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
              style={{ textDecoration: 'none' }}
            >
              Architecture &amp; Setup ↗
            </a>
          </div>

          <div className="landing-stats-grid">
            <div><strong>42</strong><span>Modules</span></div>
            <div><strong>26</strong><span>Patterns</span></div>
            <div><strong>209</strong><span>Problems</span></div>
            <div><strong>31</strong><span>4-Step Hints</span></div>
            <div className="is-price">
              <strong>₹0</strong>
              <span>Free Tier · Open Access</span>
            </div>
          </div>

          {/* Interactive Sliding Window Snippet (zero fake users) */}
          <div className="landing-mini-lab">
            <div className="landing-mini-head">
              <span>LIVE INTERACTIVE PREVIEW · SLIDING WINDOW</span>
              <button
                type="button"
                className="hero-viz-step-btn"
                onClick={() => setWinStart((s) => (s + 1 > PREVIEW_ARR.length - 3 ? 0 : s + 1))}
              >
                Slide Window →
              </button>
            </div>
            <div className="landing-mini-bars">
              {PREVIEW_ARR.map((val, idx) => {
                const active = idx >= winStart && idx <= winEnd;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`landing-mini-bar-col${active ? ' is-active' : ''}`}
                    onClick={() => setWinStart(Math.min(idx, PREVIEW_ARR.length - 3))}
                  >
                    <small>{val}</small>
                    <span style={{ height: `${Math.round((val / 13) * 100)}%` }} />
                    <em>{idx === winStart ? 'L' : idx === winEnd ? 'R' : ''}</em>
                  </button>
                );
              })}
            </div>
            <div className="landing-mini-foot">
              <code>sum[{winStart}..{winEnd}] = {winSum}</code>
              <span>O(N) single pass</span>
            </div>
          </div>
        </div>

        {/* Auth Card */}
        <aside className="landing-auth-wrap" id="auth-panel" aria-label="Sign in or create account">
          <div className="landing-auth-card">
            <div className="landing-offer-strip">
              <span className="trial-badge-dot" />
              <div>
                <strong>100% Free Open Access</strong>
                <small>All 42 modules, 26 patterns, Arena &amp; AI Tutor unlocked at ₹0</small>
              </div>
            </div>

            {authTab !== 'forgot_password' && (
              <div className="landing-auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'signin'}
                  className={authTab === 'signin' ? 'is-active' : ''}
                  onClick={() => { setAuthTab('signin'); setAuthError(''); setForgotSuccess(''); }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'signup'}
                  className={authTab === 'signup' ? 'is-active' : ''}
                  onClick={() => { setAuthTab('signup'); setAuthError(''); setForgotSuccess(''); }}
                >
                  Sign Up Free
                </button>
              </div>
            )}

            {authTab === 'forgot_password' ? (
              <form className="auth-form" onSubmit={handleForgotPasswordSubmit}>
                <h2 className="auth-form-title">Reset Password</h2>
                <p className="auth-form-desc">
                  {!showForgotOtpScreen
                    ? 'Enter your email and we will send a 6-digit recovery code.'
                    : `Enter the code sent to ${forgotEmail} and your new password.`}
                </p>

                {!showForgotOtpScreen ? (
                  <div className="form-group">
                    <label htmlFor="forgot-email">Email Address</label>
                    <input id="forgot-email" className="landing-input" type="email" placeholder="you@email.com" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} required />
                  </div>
                ) : (
                  <>
                    <div className="form-group">
                      <label htmlFor="forgot-otp">6-Digit Code</label>
                      <input
                        id="forgot-otp"
                        className="landing-input landing-otp"
                        type="text"
                        placeholder="000000"
                        value={forgotOtpCode}
                        onChange={(e) => setForgotOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        required
                        pattern="\d{6}"
                        maxLength={6}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="forgot-pass">New Password <span className="label-helper">(min 6 chars)</span></label>
                      <div className="landing-pass-wrap">
                        <input id="forgot-pass" className="landing-input" type={showPassword ? 'text' : 'password'} placeholder="Create a strong password" value={forgotNewPassword} onChange={(e) => setForgotNewPassword(e.target.value)} required minLength={6} />
                        {renderPasswordToggle()}
                      </div>
                    </div>
                  </>
                )}

                {authError && <div className="auth-error">{authError}</div>}
                {forgotSuccess && <div className="auth-success-alert">{forgotSuccess}</div>}

                <button type="submit" className="btn btn-primary auth-submit-btn" disabled={authLoading}>
                  {authLoading ? 'Processing...' : (!showForgotOtpScreen ? 'Send Reset Code' : 'Reset & Sign In')}
                </button>
                <p className="auth-form-footer-link">
                  {!showForgotOtpScreen ? (
                    <>Remembered it? <span onClick={() => { setAuthTab('signin'); setAuthError(''); setForgotSuccess(''); }}>Sign In →</span></>
                  ) : (
                    <span onClick={() => { setShowForgotOtpScreen(false); setAuthError(''); setForgotSuccess(''); }}>← Try another email</span>
                  )}
                </p>
              </form>
            ) : authTab === 'signin' ? (
              <form className="auth-form" onSubmit={handleSignInSubmit}>
                <div className="form-group">
                  <label htmlFor="signin-email">Email Address</label>
                  <input id="signin-email" className="landing-input" type="email" placeholder="you@email.com" value={signInEmail} onChange={(e) => setSignInEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="signin-pass" className="landing-label-row">
                    <span>Password</span>
                    <button type="button" className="landing-link-btn" onClick={() => { setAuthTab('forgot_password'); setAuthError(''); setForgotSuccess(''); }}>
                      Forgot password?
                    </button>
                  </label>
                  <div className="landing-pass-wrap">
                    <input id="signin-pass" className="landing-input" type={showPassword ? 'text' : 'password'} placeholder="Your password" value={signInPassword} onChange={(e) => setSignInPassword(e.target.value)} required />
                    {renderPasswordToggle()}
                  </div>
                </div>
                {authError && <div className="auth-error">{authError}</div>}
                <button type="submit" className="btn btn-primary auth-submit-btn" disabled={authLoading}>
                  {authLoading ? 'Signing in...' : 'Sign In to Workspace →'}
                </button>
                <p className="auth-form-footer-link">
                  New to dsaflow.app? <span onClick={() => setAuthTab('signup')}>Create your free account →</span>
                </p>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleSignUpSubmit}>
                {!showOtpScreen ? (
                  <>
                    <div className="form-group">
                      <label htmlFor="signup-name">Full Name</label>
                      <input id="signup-name" className="landing-input" type="text" placeholder="Your full name" value={signUpName} onChange={(e) => setSignUpName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="signup-email">Email Address</label>
                      <input id="signup-email" className="landing-input" type="email" placeholder="you@email.com" value={signUpEmail} onChange={(e) => setSignUpEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="signup-phone">WhatsApp Number <span className="label-helper">(optional updates)</span></label>
                      <input id="signup-phone" className="landing-input" type="tel" placeholder="+91 98765 43210" value={signUpPhone} onChange={(e) => setSignUpPhone(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="signup-pass">Password <span className="label-helper">(min 6 chars)</span></label>
                      <div className="landing-pass-wrap">
                        <input id="signup-pass" className="landing-input" type={showPassword ? 'text' : 'password'} placeholder="Create a strong password" value={signUpPassword} onChange={(e) => setSignUpPassword(e.target.value)} required minLength={6} />
                        {renderPasswordToggle()}
                      </div>
                    </div>
                    {authError && <div className="auth-error">{authError}</div>}
                    <label className="landing-terms">
                      <input type="checkbox" required />
                      <span>
                        I agree to the{' '}
                        <a href="/terms" style={{ color: 'var(--accent-brand)' }}>Terms of Service</a>{' '}
                        and{' '}
                        <a href="/privacy" style={{ color: 'var(--accent-brand)' }}>Privacy Policy</a>.
                      </span>
                    </label>
                    <button type="submit" className="btn btn-primary auth-submit-btn" disabled={authLoading}>
                      {authLoading ? 'Sending OTP...' : 'Create Free Account →'}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="form-group" style={{ textAlign: 'center' }}>
                      <h2 className="auth-form-title">Verify your email</h2>
                      <p className="auth-form-desc">Enter the 6-digit code sent to <strong>{signUpEmail}</strong></p>
                    </div>
                    <div className="form-group">
                      <input
                        className="landing-input landing-otp"
                        type="text"
                        placeholder="000000"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        required
                        pattern="\d{6}"
                        maxLength={6}
                        aria-label="6-digit verification code"
                      />
                    </div>
                    {authError && <div className="auth-error">{authError}</div>}
                    <button type="submit" className="btn btn-primary auth-submit-btn" disabled={authLoading}>
                      {authLoading ? 'Verifying...' : 'Verify & Create Account →'}
                    </button>
                    <p className="auth-form-footer-link">
                      Didn&apos;t get the email? <span onClick={() => { setShowOtpScreen(false); setAuthError(''); }}>Go back</span>
                    </p>
                  </>
                )}
              </form>
            )}

            <div className="landing-trust-line">
              Secured OTP auth · Server-verified Razorpay payments · No fake testimonials
            </div>
          </div>
        </aside>
      </section>

      {/* Complete Feature Matrix (indexable by search engines) */}
      <main className="landing-main">
        <section className="landing-section" id="features">
          <div className="landing-section-head">
            <span className="proof-eyebrow">EVERYTHING INSIDE DSAFLOW.APP</span>
            <h2>Every tool you need to learn, unblock, remember, and test yourself.</h2>
            <p>One focused workspace built for real engineering interviews — no cluttered tabs, no fabricated ratings.</p>
          </div>

          <div className="landing-groups">
            {FEATURE_GROUPS.map((group) => (
              <div key={group.eyebrow} className="landing-group">
                <div className="landing-group-head">
                  <span className="proof-eyebrow">{group.eyebrow}</span>
                  <h3>{group.title}</h3>
                </div>
                <div className="landing-feature-grid">
                  {group.items.map((feat) => (
                    <article key={feat.title} className="landing-feature-card">
                      <h4>{feat.title}</h4>
                      <p>{feat.desc}</p>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="landing-section" id="how-it-works">
          <div className="landing-section-head">
            <span className="proof-eyebrow">HOW IT WORKS</span>
            <h2>From blank editor to unassisted solves</h2>
          </div>
          <div className="landing-steps">
            <div className="landing-step">
              <span>01</span>
              <h3>Find your starting point</h3>
              <p>Take the optional 10-minute placement check or hit Continue right from Phase 0.</p>
            </div>
            <div className="landing-step">
              <span>02</span>
              <h3>Follow your Daily Mission</h3>
              <p>1 concept, 3 hinted problems, and 1 spaced revision each day — with Focus Mode to cut noise.</p>
            </div>
            <div className="landing-step">
              <span>03</span>
              <h3>Test without help</h3>
              <p>Use Blind Guess Mode, Timed Mock Rounds, and Break My Code to build real self-tested readiness.</p>
            </div>
          </div>
        </section>

        {/* Free Open Access */}
        <section className="landing-section" id="pricing">
          <div className="landing-section-head">
            <span className="proof-eyebrow">FREE OPEN ACCESS</span>
            <h2>Everything unlocked on the free tier. No paywalls, no credit card.</h2>
          </div>
          <div className="landing-pricing-grid" style={{ gridTemplateColumns: 'minmax(0, 560px)', justifyContent: 'center' }}>
            <div className="landing-price-card is-featured">
              <span className="landing-price-tag is-amber">OPEN FOR EVERYONE</span>
              <h3>Free Tier · Full Access</h3>
              <div className="landing-price-num">
                <strong>₹0</strong>
                <small>full workspace unlocked</small>
              </div>
              <ul>
                <li>All 42 DSA modules, 7 quizzes &amp; 26 coding patterns</li>
                <li>3D Memory Visualizer, Coding Arena (C++/Java/Python/JS) &amp; Online IDE</li>
                <li>31 offline 4-step hints, spaced revision, mistake journal &amp; sprint planner</li>
                <li>AI Tutor (10 free server messages/day + unlimited with your own Groq key)</li>
              </ul>
              <button type="button" className="btn btn-primary" onClick={() => scrollToAuth('signup')}>
                Create Free Account →
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <strong>dsaflow.app</strong>
        <span>
          Built by <strong>Vadagam Manikanta (Manikanta V S S S)</strong> ·{' '}
          <a href="https://github.com/vadagammanikanta" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>GitHub</a> ·{' '}
          <a href="https://github.com/vadagammanikanta/dsaflow.app" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Repository</a> ·{' '}
          <a href="https://www.linkedin.com/in/manikanta-v-s-s-s-b7824731b/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>LinkedIn</a> ·{' '}
          <a href="https://www.instagram.com/dsaflow.app/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Instagram</a> ·{' '}
          <a href="/terms" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Terms</a> ·{' '}
          <a href="/privacy" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Privacy</a>
        </span>
      </footer>
    </div>
  );
}
