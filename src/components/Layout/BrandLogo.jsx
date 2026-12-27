import React from 'react';

export function BrandMark({ size = 28 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className="brand-mark-svg"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <defs>
        <linearGradient id="dfNavGrad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f3b55a" />
          <stop offset="52%" stopColor="#e09a3c" />
          <stop offset="100%" stopColor="#9a74e8" />
        </linearGradient>
        <linearGradient id="dfNavFlow" x1="14" y1="44" x2="50" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e09a3c" />
          <stop offset="60%" stopColor="#9a74e8" />
          <stop offset="100%" stopColor="#5bc8d4" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#171410" stroke="url(#dfNavGrad)" strokeWidth="2.8" />
      <path d="M18 42 C24 42, 24 22, 34 22 L46 22" fill="none" stroke="url(#dfNavFlow)" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M18 42 L30 42 C38 42, 38 32, 46 32" fill="none" stroke="url(#dfNavGrad)" strokeWidth="3.5" strokeLinecap="round" opacity="0.58" />
      <circle cx="18" cy="42" r="4.6" fill="#f3b55a" />
      <circle cx="32" cy="22" r="4" fill="#9a74e8" />
      <circle cx="46" cy="22" r="4.6" fill="#5bc8d4" />
      <circle cx="46" cy="32" r="3" fill="#e09a3c" opacity="0.85" />
    </svg>
  );
}

export default function BrandLogo({ size = 26, showWordmark = true, className = '' }) {
  return (
    <span className={`brand-logo ${className}`.trim()} style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
      <BrandMark size={size} />
      {showWordmark && (
        <span className="brand-wordmark" style={{ fontWeight: 800, letterSpacing: '-0.03em' }}>
          dsaflow<span style={{ color: 'var(--accent-brand)' }}>.app</span>
        </span>
      )}
    </span>
  );
}
