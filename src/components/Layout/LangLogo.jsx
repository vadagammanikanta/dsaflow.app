import React from 'react';

export const LANGUAGE_META = Object.freeze({
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    short: 'JS',
    tagline: 'ES2023 • Node.js',
    accent: '#F7DF1E',
  },
  cpp: {
    id: 'cpp',
    name: 'C++',
    short: 'C++',
    tagline: 'GCC 17 • STL',
    accent: '#659AD2',
  },
  java: {
    id: 'java',
    name: 'Java',
    short: 'Java',
    tagline: 'JDK 17 • OOP',
    accent: '#EA2D2E',
  },
  python: {
    id: 'python',
    name: 'Python',
    short: 'Py',
    tagline: 'Python 3 • Clean',
    accent: '#3776AB',
  },
});

export const SUPPORTED_LANGUAGES = Object.freeze(['javascript', 'cpp', 'java', 'python']);

export function getLanguageMeta(lang) {
  const key = String(lang || '').toLowerCase();
  if (key === 'js') return LANGUAGE_META.javascript;
  if (key === 'c++') return LANGUAGE_META.cpp;
  if (key === 'py') return LANGUAGE_META.python;
  return LANGUAGE_META[key] || {
    id: key || 'code',
    name: lang ? String(lang).charAt(0).toUpperCase() + String(lang).slice(1) : 'Code',
    short: (lang || '?').slice(0, 3).toUpperCase(),
    tagline: 'Language',
    accent: '#e09a3c',
  };
}

export default function LangLogo({ lang, size = 18, className = '', title }) {
  const key = String(lang || '').toLowerCase();
  const label = title || getLanguageMeta(key).name;

  if (key === 'javascript' || key === 'js') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`lang-logo lang-logo-js ${className}`.trim()}
        aria-hidden={title ? undefined : 'true'}
        role={title ? 'img' : undefined}
        aria-label={title ? label : undefined}
      >
        <rect width="64" height="64" rx="10" fill="#F7DF1E" />
        <path
          d="M27.6 46.7c0 4.3-2.5 6.3-6.2 6.3-3.3 0-5.2-1.7-6.2-3.8l4.4-2.6c.8 1.5 1.6 2.7 3.4 2.7 1.7 0 2.8-.7 2.8-3.3V28h5.8v18.7zm14.9 6.3c-4.7 0-7.7-2.2-9.2-5.1l4.4-2.5c1.1 1.9 2.6 3.2 5.2 3.2 2.2 0 3.6-1.1 3.6-2.6 0-1.8-1.4-2.4-3.8-3.5l-1.3-.6c-3.8-1.6-6.3-3.7-6.3-8 0-4 3-7 7.8-7 3.4 0 5.8 1.2 7.6 4.2l-4.2 2.7c-.9-1.6-1.9-2.3-3.4-2.3-1.6 0-2.5 1-2.5 2.3 0 1.6 1 2.2 3.3 3.2l1.3.6c4.5 1.9 7 3.9 7 8.3 0 4.7-3.7 7.1-8.7 7.1z"
          fill="#1A1A1A"
        />
      </svg>
    );
  }

  if (key === 'cpp' || key === 'c++') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`lang-logo lang-logo-cpp ${className}`.trim()}
        aria-hidden={title ? undefined : 'true'}
        role={title ? 'img' : undefined}
        aria-label={title ? label : undefined}
      >
        <path
          d="M32 4L56.25 18V46L32 60L7.75 46V18L32 4Z"
          fill="#00599C"
        />
        <path
          d="M56.25 18V46L32 60V32L56.25 18Z"
          fill="#004482"
        />
        <path
          d="M56.25 18L32 32L7.75 18L32 4L56.25 18Z"
          fill="#659AD2"
        />
        <path
          d="M32 16C23.16 16 16 23.16 16 32C16 40.84 23.16 48 32 48C37.9 48 43.06 44.8 45.82 40.04L39.6 36.44C38.08 39.06 35.25 40.82 32 40.82C27.13 40.82 23.18 36.87 23.18 32C23.18 27.13 27.13 23.18 32 23.18C35.25 23.18 38.08 24.94 39.6 27.56L45.82 23.96C43.06 19.2 37.9 16 32 16Z"
          fill="#FFFFFF"
        />
        <path d="M44.5 27.8h2.6v3.1h3.1v2.6h-3.1v3.1h-2.6v-3.1h-3.1v-2.6h3.1v-3.1z" fill="#FFFFFF" />
        <path d="M52.3 27.8h2.4v3.1h3.1v2.6h-3.1v3.1h-2.4v-3.1h-3.1v-2.6h3.1v-3.1z" fill="#FFFFFF" />
      </svg>
    );
  }

  if (key === 'java') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`lang-logo lang-logo-java ${className}`.trim()}
        aria-hidden={title ? undefined : 'true'}
        role={title ? 'img' : undefined}
        aria-label={title ? label : undefined}
      >
        <path
          d="M35.4 6.5c2.2 4.6-4.2 7.2-6.1 11.1-1.6 3.2.2 6.1 2.7 8.4-4.7-2.6-6.9-6.6-4.4-11.2 1.9-3.5 6.9-4.7 7.8-8.3z"
          fill="#EA2D2E"
        />
        <path
          d="M42.8 11.8c1.1 3.7-2.9 5.5-4.3 8.5-1.1 2.4.1 4.5 1.8 6.1-3.3-1.8-4.8-4.8-3.1-8.1 1.4-2.7 4.7-3.6 5.6-6.5z"
          fill="#EA2D2E"
        />
        <path
          d="M21 31h22c0 8.8-4.6 14.5-11 14.5S21 39.8 21 31z"
          fill="#5382A1"
        />
        <path
          d="M42.4 33h3.2c3.5 0 6.2 2.4 6.2 5.4 0 3.2-2.8 5.6-6.4 5.6h-3.6"
          stroke="#5382A1"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M17 48.2c4.7 2.2 11.2 3.1 16.9 2.7 5.2-.4 9.9-1.8 13.1-3.7"
          stroke="#5382A1"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M13 53.5c6.1 3.1 13.8 4.4 21.1 3.8 6.6-.5 12.6-2.3 16.9-4.9"
          stroke="#EA2D2E"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M23 30.8c5.6-1.4 12.4-1.4 18 0"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
      </svg>
    );
  }

  if (key === 'python' || key === 'py') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`lang-logo lang-logo-py ${className}`.trim()}
        aria-hidden={title ? undefined : 'true'}
        role={title ? 'img' : undefined}
        aria-label={title ? label : undefined}
      >
        <path
          d="M31.7 6C19.6 6 20.4 11.2 20.4 11.2v5.4h11.6v1.6H15.8S8 17.3 8 29.7c0 12.3 6.8 11.9 6.8 11.9h4.1v-5.7s-.2-6.8 6.7-6.8h11.5s6.5.1 6.5-6.2V12.5S44.6 6 31.7 6zm-6.4 3.8a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z"
          fill="#3776AB"
        />
        <path
          d="M32.3 58c12.1 0 11.3-5.2 11.3-5.2v-5.4H32v-1.6h16.2S56 46.7 56 34.3c0-12.3-6.8-11.9-6.8-11.9h-4.1v5.7s.2 6.8-6.7 6.8H26.9s-6.5-.1-6.5 6.2v10.4S19.4 58 32.3 58zm6.4-3.8a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2z"
          fill="#FFD43B"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`lang-logo ${className}`.trim()}
      aria-hidden="true"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}
