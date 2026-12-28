import React from 'react';
import { SUPPORT_EMAIL } from '../../../shared/constants.js';
import BrandLogo from '../Layout/BrandLogo';

function LegalShell({ title, updated, children, onBack }) {
  return (
    <div className="legal-page" style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)', padding: '32px clamp(18px, 4vw, 48px) 64px', fontFamily: 'var(--font-main)' }}>
      <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid var(--border-glass)' }}>
          <a href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            <BrandLogo size={26} />
          </a>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              if (onBack) onBack();
              else window.location.href = '/';
            }}
          >
            ← Back to dsaflow.app
          </button>
        </div>

        <div>
          <span className="proof-eyebrow">LEGAL • DSAFLOW.APP</span>
          <h1 style={{ margin: '6px 0', fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', fontWeight: 800, letterSpacing: '-0.03em' }}>{title}</h1>
          <small style={{ color: 'var(--text-muted)' }}>Last updated: {updated}</small>
        </div>

        <div className="card" style={{ padding: '26px', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '16px', lineHeight: 1.65, fontSize: '0.94rem', color: 'var(--text-secondary)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function TermsPage({ onBack }) {
  return (
    <LegalShell title="Terms of Service" updated="December 27, 2026" onBack={onBack}>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>1. Service Overview</h2>
        <p style={{ margin: 0 }}>
          dsaflow.app provides interactive Data Structures &amp; Algorithms learning tools, coding pattern trackers, visualizers, AI tutoring, and practice assessments. It is an educational platform and does <strong>not</strong> guarantee job offers, interview outcomes, or placements at any company.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>2. Accounts &amp; Free Open Access</h2>
        <p style={{ margin: 0 }}>
          dsaflow.app is currently available on a free open-access tier with no subscription or payment required. Any prior verified lifetime payments remain honored on those accounts. Accounts are personal and may not be shared or resold.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>3. Code Execution &amp; AI Features</h2>
        <p style={{ margin: 0 }}>
          User code submitted in the Coding Arena or Online IDE is compiled and executed on an external sandbox service (Wandbox), not on the dsaflow.app application server. AI tutoring responses are generated via Groq and should be verified critically during study. Do not submit illegal, abusive, or credential-harvesting payloads.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>4. Third-Party Trademarks &amp; Open Source</h2>
        <p style={{ margin: 0 }}>
          Algorithmic reference examples fetched dynamically come from MIT-licensed <strong>TheAlgorithms</strong> repositories. Outbound links to external platforms (such as LeetCode, GeeksforGeeks, or YouTube tutorials) are provided strictly for convenience; all trademarks remain the property of their respective owners. dsaflow.app is not affiliated with or endorsed by any listed employer or platform.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>5. Refunds, Cancellations &amp; Contact</h2>
        <p style={{ margin: 0 }}>
          Lifetime Access is a one-time payment with no recurring billing or auto-renewal, so there are no subscriptions to cancel. If you experience a duplicate charge or technical billing failure that prevents access, email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'var(--accent-brand)' }}>{SUPPORT_EMAIL}</a>{' '}
          within 7 days of purchase with your Razorpay Payment ID for review and resolution.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>6. AI-Generated Draft Problems</h2>
        <p style={{ margin: 0 }}>
          Problems imported via external URLs are converted into practice drafts by AI and should be verified against the original linked source before relying on expected outputs.
        </p>
      </section>
    </LegalShell>
  );
}

export function PrivacyPage({ onBack }) {
  return (
    <LegalShell title="Privacy Policy" updated="December 27, 2026" onBack={onBack}>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>1. Information We Collect</h2>
        <p style={{ margin: 0 }}>
          When you sign up, we collect your name, email address, WhatsApp number (for optional support/updates), and learning progress (completed modules, pattern progress, notes, mistake journal, streaks, and solve times). Payment card/UPI details are handled directly by Razorpay — we never see or store card numbers or UPI PINs.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>2. How We Use Your Data</h2>
        <p style={{ margin: 0 }}>
          Your data is used solely to authenticate your account, sync your personal learning progress across sessions, verify payment entitlements, deliver transactional emails (OTP verification and receipts), and respond to support tickets. We do not sell your personal information.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>3. Security &amp; Data Isolation</h2>
        <p style={{ margin: 0 }}>
          Account data is isolated per user in Firebase Firestore under owner-only security rules and UID-scoped browser storage. OTP codes are hashed with salted HMAC-SHA256 before storage and expire automatically. Optional bring-your-own Groq API keys stay in your browser&apos;s scoped storage.
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>4. Third-Party Processors</h2>
        <p style={{ margin: 0 }}>
          We rely on Firebase (authentication &amp; database), Vercel (hosting &amp; serverless APIs), Razorpay (payments), Resend (transactional email), Groq (AI tutor inference), Wandbox (external code sandbox), and Google Analytics (aggregate usage metrics).
        </p>
      </section>
      <section>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 6px' }}>5. Founder, Deletion &amp; Contact</h2>
        <p style={{ margin: 0 }}>
          dsaflow.app is founded and developed by <strong>Vadagam Manikanta (Manikanta V S S S)</strong> (
          <a href="https://github.com/vadagammanikanta" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-brand)' }}>GitHub</a> ·{' '}
          <a href="https://github.com/vadagammanikanta/dsaflow.app" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-brand)' }}>Repository</a> ·{' '}
          <a href="https://www.linkedin.com/in/manikanta-v-s-s-s-b7824731b/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-brand)' }}>LinkedIn</a> ·{' '}
          <a href="https://www.instagram.com/dsaflow.app/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-brand)' }}>Instagram</a>
          ). To request export or deletion of your account and stored data, email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'var(--accent-brand)' }}>{SUPPORT_EMAIL}</a>.
        </p>
      </section>
    </LegalShell>
  );
}
