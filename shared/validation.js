import {
  ALLOWED_AI_ROLES,
  ALLOWED_DIFFICULTIES,
  ALLOWED_PROBLEM_HOSTNAMES,
  MAX_AI_MESSAGES,
  MAX_AI_MESSAGE_LENGTH,
  MAX_CODE_LENGTH,
  OTP_PURPOSES,
  REQUIRED_ARENA_LANGUAGES,
} from './constants.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email) {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

export function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return normalized.length >= 5 && normalized.length <= 254 && EMAIL_RE.test(normalized);
}

export function normalizePhone(phone) {
  if (typeof phone !== 'string') return '';
  return phone.replace(/\D/g, '');
}

export function isValidPhone(phone) {
  const normalized = normalizePhone(phone);
  return normalized.length >= 10 && normalized.length <= 15;
}

export function isValidOtp(otp) {
  return typeof otp === 'string' && /^\d{6}$/.test(otp.trim());
}

export function isValidOtpPurpose(purpose) {
  return typeof purpose === 'string' && OTP_PURPOSES.includes(purpose);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Exact hostname allowlist check for LeetCode / GeeksforGeeks URLs.
 * Prevents bypasses like https://evil-leetcode.com.attacker.test/...
 */
export function parseAllowedProblemUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { valid: false, error: 'Missing problem URL.' };
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, error: 'Invalid URL format.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'Only HTTP/HTTPS URLs are supported.' };
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!ALLOWED_PROBLEM_HOSTNAMES.includes(hostname)) {
    return {
      valid: false,
      error: 'Only LeetCode (leetcode.com) and GeeksforGeeks (geeksforgeeks.org) URLs are allowed.',
    };
  }

  const paths = parsed.pathname.split('/').filter(Boolean);
  let slug = '';
  if (hostname === 'leetcode.com' || hostname === 'www.leetcode.com') {
    const idx = paths.indexOf('problems');
    if (idx !== -1 && paths[idx + 1]) {
      slug = paths[idx + 1];
    }
  } else {
    const idx = paths.indexOf('problems');
    if (idx !== -1 && paths[idx + 1]) {
      slug = paths[idx + 1];
    } else if (paths[0]) {
      slug = paths[0];
    }
  }

  slug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!slug) {
    return { valid: false, error: 'Could not extract a problem slug from that URL.' };
  }

  return { valid: true, url: parsed.toString(), hostname, slug };
}

/**
 * Strict validator for AI chat message arrays.
 * Only allows 'user' and 'assistant' roles and enforces history/length bounds.
 */
export function validateAiMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { valid: false, error: 'Messages must be a non-empty array.' };
  }
  if (messages.length > MAX_AI_MESSAGES) {
    return { valid: false, error: `Conversation history exceeds max limit of ${MAX_AI_MESSAGES} messages.` };
  }

  const sanitized = [];
  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') {
      return { valid: false, error: 'Each message must be an object.' };
    }
    if (!ALLOWED_AI_ROLES.includes(msg.role)) {
      return { valid: false, error: `Disallowed message role: ${String(msg.role)}` };
    }
    if (typeof msg.content !== 'string' || msg.content.trim().length === 0) {
      return { valid: false, error: 'Each message must contain non-empty text content.' };
    }
    if (msg.content.length > MAX_AI_MESSAGE_LENGTH) {
      return { valid: false, error: `Message exceeds max length of ${MAX_AI_MESSAGE_LENGTH} characters.` };
    }
    sanitized.push({ role: msg.role, content: msg.content });
  }
  return { valid: true, messages: sanitized };
}

/**
 * Strict schema validation for AI-imported coding problems.
 */
export function validateImportedProblem(problem) {
  if (!problem || typeof problem !== 'object' || Array.isArray(problem)) {
    return { valid: false, error: 'Problem payload must be an object.' };
  }
  const requiredStrings = ['id', 'title', 'category', 'content'];
  for (const field of requiredStrings) {
    if (typeof problem[field] !== 'string' || problem[field].trim().length === 0) {
      return { valid: false, error: `Missing or invalid field: ${field}` };
    }
  }
  if (!/^[a-z0-9][a-z0-9-]{1,80}$/.test(problem.id.trim())) {
    return { valid: false, error: 'Invalid problem id slug.' };
  }
  if (!ALLOWED_DIFFICULTIES.includes(problem.difficulty)) {
    return { valid: false, error: `Invalid difficulty: ${String(problem.difficulty)}` };
  }
  if (!problem.starterCode || typeof problem.starterCode !== 'object') {
    return { valid: false, error: 'Missing starterCode object.' };
  }
  if (!problem.drivers || typeof problem.drivers !== 'object') {
    return { valid: false, error: 'Missing drivers object.' };
  }
  for (const lang of REQUIRED_ARENA_LANGUAGES) {
    if (typeof problem.starterCode[lang] !== 'string' || !problem.starterCode[lang].trim()) {
      return { valid: false, error: `Missing starterCode for language: ${lang}` };
    }
    if (problem.starterCode[lang].length > MAX_CODE_LENGTH) {
      return { valid: false, error: `starterCode too large for language: ${lang}` };
    }
    if (typeof problem.drivers[lang] !== 'string' || !problem.drivers[lang].trim()) {
      return { valid: false, error: `Missing driver for language: ${lang}` };
    }
    if (problem.drivers[lang].length > MAX_CODE_LENGTH) {
      return { valid: false, error: `driver too large for language: ${lang}` };
    }
  }
  if (!Array.isArray(problem.testCases) || problem.testCases.length < 2 || problem.testCases.length > 20) {
    return { valid: false, error: 'testCases must be an array with 2 to 20 entries.' };
  }
  const normalizedCases = [];
  for (const tc of problem.testCases) {
    if (!tc || typeof tc !== 'object') {
      return { valid: false, error: 'Each test case must be an object.' };
    }
    if (typeof tc.input !== 'string' || typeof tc.expectedOutput !== 'string') {
      return { valid: false, error: 'Each test case must have string input and expectedOutput.' };
    }
    normalizedCases.push({
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      isHidden: Boolean(tc.isHidden),
    });
  }

  return {
    valid: true,
    problem: {
      id: problem.id.trim(),
      title: problem.title.trim().slice(0, 120),
      difficulty: problem.difficulty,
      category: problem.category.trim().slice(0, 60),
      content: problem.content.trim().slice(0, 15_000),
      starterCode: Object.fromEntries(REQUIRED_ARENA_LANGUAGES.map(l => [l, problem.starterCode[l]])),
      drivers: Object.fromEntries(REQUIRED_ARENA_LANGUAGES.map(l => [l, problem.drivers[l]])),
      testCases: normalizedCases,
      source: 'ai-generated-unverified',
    },
  };
}
