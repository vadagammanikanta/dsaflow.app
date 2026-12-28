// Shared constants used across frontend, backend APIs, and tests.

export const PUBLIC_APP_URL = 'https://dsaflow.app';
export const SUPPORT_EMAIL = 'dsaflow@outlook.com';
export const ADMIN_EMAIL = 'vadagammanikanta2006@gmail.com';
export const FROM_EMAIL = 'dsaflow.app <noreply@dsaflow.app>';

export const FREE_ACCESS_MODE = true;
export const PLAN_ID = 'lifetime_premium';
export const PLAN_AMOUNT_PAISE = 9900; // ₹99 INR
export const PLAN_CURRENCY = 'INR';
export const TRIAL_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_PURPOSES = Object.freeze(['signup', 'password_reset']);

export const ALLOWED_PROBLEM_HOSTNAMES = Object.freeze([
  'leetcode.com',
  'www.leetcode.com',
  'geeksforgeeks.org',
  'www.geeksforgeeks.org',
  'practice.geeksforgeeks.org',
]);

export const MAX_CODE_LENGTH = 50_000;
export const MAX_STDIN_LENGTH = 20_000;
export const MAX_AI_MESSAGES = 20;
export const MAX_AI_MESSAGE_LENGTH = 4_000;
export const MAX_SUPPORT_SUBJECT_LENGTH = 160;
export const MAX_SUPPORT_MESSAGE_LENGTH = 4_000;

export const ALLOWED_AI_ROLES = Object.freeze(['user', 'assistant']);
export const ALLOWED_DIFFICULTIES = Object.freeze(['Easy', 'Intermediate', 'Advanced']);
export const REQUIRED_ARENA_LANGUAGES = Object.freeze(['javascript', 'python', 'cpp', 'java']);

export const COMPILER_MAP = Object.freeze({
  javascript: 'nodejs-20.17.0',
  js: 'nodejs-20.17.0',
  python: 'cpython-3.12.7',
  py: 'cpython-3.12.7',
  cpp: 'gcc-13.2.0',
  'c++': 'gcc-13.2.0',
  java: 'openjdk-jdk-22+36',
  c: 'gcc-13.2.0-c',
  csharp: 'mono-head',
  cs: 'mono-head',
  go: 'go-head',
  rust: 'rust-head',
  rs: 'rust-head',
  ruby: 'ruby-head',
  rb: 'ruby-head',
  php: 'php-head',
  swift: 'swift-head',
  kotlin: 'kotlin-head',
  kt: 'kotlin-head',
});
