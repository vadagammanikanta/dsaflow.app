import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { openRazorpayCheckout } from '../../../modules/payment/payment';
import { SUPPORT_EMAIL } from '../../../shared/constants.js';

export default function PaywallGate() {
  const { user, logout, payAndUnlock } = useAuth();
  const [paymentError, setPaymentError] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  const handlePayNow = async () => {
    setPaymentError('');
    setPaymentLoading(true);
    try {
      const checkoutResponse = await openRazorpayCheckout(user);
      await payAndUnlock(checkoutResponse);
    } catch (err) {
      setPaymentError(err.message || 'Payment could not be completed.');
    } finally {
      setPaymentLoading(false);
    }
  };

  return (
    <div className="overlay-fullscreen payment-overlay" style={{ display: 'flex' }}>
      <div className="auth-glow-bg"></div>
      <div className="payment-card" style={{ maxWidth: '480px' }}>
        <div className="payment-icon">⏳</div>
        <h2 className="payment-title">Your Free Trial Has Ended</h2>
        <p className="payment-subtitle">Get <strong>lifetime access</strong> to dsaflow.app for just</p>
        <div className="payment-price">
          <span className="price-original">₹499</span>
          <span className="price-current">₹99</span>
          <span className="price-badge">80% OFF · ONE-TIME</span>
        </div>
        <p className="payment-desc">One-time payment • Lifetime access • Server-verified checkout</p>

        <div className="payment-features">
          <div className="pf-item"><span className="pf-icon">🧩</span> 42 structured DSA modules</div>
          <div className="pf-item"><span className="pf-icon">🔄</span> Coding Patterns &amp; Problem Tracker</div>
          <div className="pf-item"><span className="pf-icon">🤖</span> AI Placement Assistant (Powered by Groq)</div>
          <div className="pf-item"><span className="pf-icon">🔥</span> Daily Streak Tracker &amp; Interview Countdown</div>
          <div className="pf-item"><span className="pf-icon">📊</span> Interactive Visualizers &amp; Coding Arena</div>
          <div className="pf-item"><span className="pf-icon">🎯</span> Mock Quizzes &amp; Placement Roadmap</div>
        </div>

        <button className="btn btn-accent payment-cta" onClick={handlePayNow} disabled={paymentLoading}>
          {paymentLoading ? '⏳ Verifying Payment...' : '💳 Pay ₹99 (was ₹499) — Unlock Lifetime Access'}
        </button>
        <div className="payment-security">
          🔒 Verified by Razorpay &amp; server signature check • Support:{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}>
            {SUPPORT_EMAIL}
          </a>
        </div>
        <button className="btn btn-secondary" onClick={logout} style={{ marginTop: '14px', width: '100%', opacity: 0.7, fontSize: '0.82rem' }}>
          Sign out &amp; switch account
        </button>

        {paymentError && <div className="payment-error">{paymentError}</div>}
      </div>
    </div>
  );
}
