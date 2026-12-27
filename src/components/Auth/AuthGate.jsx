import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const SAMPLE_ACTIVITY_FEED = [
  { name: 'Rahul K.', city: 'Hyderabad', action: 'completed Arrays & Hashing', ago: 'sample' },
  { name: 'Priya S.', city: 'Bangalore', action: 'solved 3 sliding window problems', ago: 'sample' },
  { name: 'Arjun M.', city: 'Chennai', action: 'completed Binary Trees module', ago: 'sample' },
  { name: 'Sneha R.', city: 'Pune', action: 'hit a 7-day streak', ago: 'sample' },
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

  const [activityIdx, setActivityIdx] = useState(0);
  const [activityVisible, setActivityVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setActivityVisible(false);
      setTimeout(() => {
        setActivityIdx(prev => (prev + 1) % SAMPLE_ACTIVITY_FEED.length);
        setActivityVisible(true);
      }, 400);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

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
      onClick={() => setShowPassword(s => !s)}
      title={showPassword ? 'Hide Password' : 'Show Password'}
    >
      {showPassword ? '🙈' : '👁'}
    </button>
  );

  return (
    <div className="auth-page-container">
      <div className="auth-glow-bg"></div>

      <div className="auth-side-promo">
        <div className="promo-grid-lines"></div>
        <div className="promo-glow-spot"></div>

        <div className="promo-header">
          <div className="auth-brand">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            <span>dsaflow.app</span>
          </div>
          <span className="promo-edition-badge">Placement Edition</span>
        </div>

        <div className="promo-main">
          <h1 className="promo-headline">
            Master DSA. <br />
            <span className="gradient-text">Ace Your Placements.</span>
          </h1>
          <p className="promo-subtext">
            Interactive learning environment built for students preparing for product-based engineering interviews. Learn concepts visually and practice in real time.
          </p>

          <div className="promo-stats">
            <div className="promo-stat-card">
              <span className="stat-value">42</span>
              <span className="stat-label">Modules</span>
            </div>
            <div className="promo-stat-card">
              <span className="stat-value">4</span>
              <span className="stat-label">Languages</span>
            </div>
            <div className="promo-stat-card">
              <span className="stat-value">₹99</span>
              <span className="stat-label">Lifetime</span>
            </div>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '12px 16px', marginTop: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Demo Preview · Sample Activity</span>
            </div>
            <div style={{ opacity: activityVisible ? 1 : 0, transition: 'opacity 0.4s ease', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, rgba(124,77,255,0.5), rgba(6,182,212,0.5))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>
                {SAMPLE_ACTIVITY_FEED[activityIdx].name[0]}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#e2e8f0', lineHeight: 1.3 }}>
                  <strong>{SAMPLE_ACTIVITY_FEED[activityIdx].name}</strong> · {SAMPLE_ACTIVITY_FEED[activityIdx].city}
                </p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                  {SAMPLE_ACTIVITY_FEED[activityIdx].action}
                </p>
              </div>
            </div>
          </div>

          <div className="promo-features-list">
            <div className="promo-feature-card">
              <span className="feature-icon">🧩</span>
              <div className="feature-card-body">
                <h4>Interactive Visualizers</h4>
                <p>Step through code execution and watch structures update dynamically.</p>
              </div>
            </div>
            <div className="promo-feature-card">
              <span className="feature-icon">💻</span>
              <div className="feature-card-body">
                <h4>Built-in Coding Arena</h4>
                <p>Solve problems in JavaScript, C++, Java, or Python with server-side test judging.</p>
              </div>
            </div>
            <div className="promo-feature-card">
              <span className="feature-icon">🧠</span>
              <div className="feature-card-body">
                <h4>Groq AI Tutor Integration</h4>
                <p>Resolve doubts instantly with your personalized Groq-powered DSA tutor.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-side-form">
        <div className="auth-card">
          <div className="auth-brand-mobile">
            <div className="auth-brand">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              <span>dsaflow.app</span>
            </div>
            <p className="auth-subtitle">Structured DSA Learning for Technical Interviews</p>
          </div>

          <div className="trial-promo-badge">
            <span className="trial-badge-dot"></span>
            🎯 <strong>1-Day FREE Trial</strong> — Then ₹99 for Lifetime Access
          </div>

          {authTab !== 'forgot_password' && (
            <div className="auth-tabs-pill">
              <button className={`auth-tab-pill-btn ${authTab === 'signin' ? 'active' : ''}`} onClick={() => { setAuthTab('signin'); setAuthError(''); setForgotSuccess(''); }}>Sign In</button>
              <button className={`auth-tab-pill-btn ${authTab === 'signup' ? 'active' : ''}`} onClick={() => { setAuthTab('signup'); setAuthError(''); setForgotSuccess(''); }}>Sign Up Free</button>
            </div>
          )}

          {authTab === 'forgot_password' ? (
            <form className="auth-form" onSubmit={handleForgotPasswordSubmit}>
              <h3 className="auth-form-title">Reset Password</h3>
              <p className="auth-form-desc">
                {!showForgotOtpScreen
                  ? "Enter your email address and we'll send you a 6-digit recovery code."
                  : `Enter the code sent to ${forgotEmail} and your new password.`}
              </p>

              {!showForgotOtpScreen ? (
                <div className="form-group">
                  <label>Email Address</label>
                  <div className="input-with-icon">
                    <input type="email" placeholder="your@email.com" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} required />
                  </div>
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label>6-Digit Code</label>
                    <div className="input-with-icon">
                      <input
                        type="text"
                        placeholder="000000"
                        value={forgotOtpCode}
                        onChange={e => setForgotOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        required
                        pattern="\d{6}"
                        maxLength={6}
                        style={{ letterSpacing: '4px', textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>New Password <span className="label-helper">(min 6 characters)</span></label>
                    <div className="input-with-icon">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a strong password"
                        value={forgotNewPassword}
                        onChange={e => setForgotNewPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                      {renderPasswordToggle()}
                    </div>
                  </div>
                </>
              )}

              {authError && <div className="auth-error">{authError}</div>}
              {forgotSuccess && <div className="auth-success-alert">{forgotSuccess}</div>}

              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={authLoading}>
                <span className="btn-text">{authLoading ? '⏳ Processing...' : (!showForgotOtpScreen ? 'Send Reset Code' : 'Reset & Log In')}</span>
              </button>

              <p className="auth-form-footer-link">
                {!showForgotOtpScreen ? (
                  <>Remembered your password? <span onClick={() => { setAuthTab('signin'); setAuthError(''); setForgotSuccess(''); }}>Sign In →</span></>
                ) : (
                  <span onClick={() => { setShowForgotOtpScreen(false); setAuthError(''); setForgotSuccess(''); }}>← Try a different email</span>
                )}
              </p>
            </form>
          ) : authTab === 'signin' ? (
            <form className="auth-form" onSubmit={handleSignInSubmit}>
              <div className="form-group">
                <label>Email Address</label>
                <div className="input-with-icon">
                  <input type="email" placeholder="your@email.com" value={signInEmail} onChange={e => setSignInEmail(e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <span>Password</span>
                  <span onClick={() => { setAuthTab('forgot_password'); setAuthError(''); setForgotSuccess(''); }} className="auth-forgot-link">Forgot Password?</span>
                </label>
                <div className="input-with-icon">
                  <input type={showPassword ? 'text' : 'password'} placeholder="Your password" value={signInPassword} onChange={e => setSignInPassword(e.target.value)} required />
                  {renderPasswordToggle()}
                </div>
              </div>
              {authError && <div className="auth-error">{authError}</div>}
              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={authLoading}>
                <span className="btn-text">{authLoading ? '⏳ Signing In...' : 'Sign In'}</span>
              </button>
              <p className="auth-form-footer-link">
                Don&apos;t have an account? <span onClick={() => setAuthTab('signup')}>Sign up free →</span>
              </p>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleSignUpSubmit}>
              {!showOtpScreen ? (
                <>
                  <div className="form-group">
                    <label>Full Name</label>
                    <div className="input-with-icon">
                      <input type="text" placeholder="Your full name" value={signUpName} onChange={e => setSignUpName(e.target.value)} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <div className="input-with-icon">
                      <input type="email" placeholder="your@email.com" value={signUpEmail} onChange={e => setSignUpEmail(e.target.value)} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>WhatsApp Number <span className="label-helper">(for placement alerts)</span></label>
                    <div className="input-with-icon">
                      <input type="tel" placeholder="+91 98765 43210" value={signUpPhone} onChange={e => setSignUpPhone(e.target.value)} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Password <span className="label-helper">(min 6 characters)</span></label>
                    <div className="input-with-icon">
                      <input type={showPassword ? 'text' : 'password'} placeholder="Create a strong password" value={signUpPassword} onChange={e => setSignUpPassword(e.target.value)} required minLength={6} />
                      {renderPasswordToggle()}
                    </div>
                  </div>
                  {authError && <div className="auth-error">{authError}</div>}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <input type="checkbox" id="terms-checkbox" required style={{ marginTop: '4px', cursor: 'pointer', accentColor: 'var(--accent-cyan)' }} />
                    <label htmlFor="terms-checkbox" style={{ cursor: 'pointer', lineHeight: '1.4' }}>
                      I agree to the <span style={{ color: 'var(--accent-cyan)' }}>Terms of Service</span> and <span style={{ color: 'var(--accent-cyan)' }}>Privacy Policy</span>.
                    </label>
                  </div>
                  <button type="submit" className="btn btn-accent auth-submit-btn" disabled={authLoading}>
                    <span className="btn-text">{authLoading ? '⏳ Sending OTP...' : '🚀 Start Free Trial'}</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="form-group" style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <label style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '8px' }}>Verify Your Email</label>
                    <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>We&apos;ve sent a 6-digit code to <strong>{signUpEmail}</strong></p>
                  </div>
                  <div className="form-group">
                    <div className="input-with-icon">
                      <input
                        type="text"
                        placeholder="Enter 6-digit code"
                        value={otpCode}
                        onChange={e => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        required
                        pattern="\d{6}"
                        maxLength={6}
                        style={{ letterSpacing: '4px', textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}
                      />
                    </div>
                  </div>
                  {authError && <div className="auth-error">{authError}</div>}
                  <button type="submit" className="btn btn-accent auth-submit-btn" disabled={authLoading}>
                    <span className="btn-text">{authLoading ? '⏳ Verifying...' : 'Verify & Create Account'}</span>
                  </button>
                  <p className="auth-form-footer-link" style={{ marginTop: '16px', textAlign: 'center' }}>
                    Didn&apos;t receive code? <span onClick={() => { setShowOtpScreen(false); setAuthError(''); }}>Go back</span>
                  </p>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
