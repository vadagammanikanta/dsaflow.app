import crypto from 'node:crypto';

const DEFAULT_ALLOWED_ORIGINS = [
  'https://dsaflow.app',
  'https://www.dsaflow.app',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'capacitor://localhost',
  'http://localhost',
];

function getAllowedOrigins() {
  const extra = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  return new Set([...DEFAULT_ALLOWED_ORIGINS, ...extra]);
}

export function setCorsHeaders(req, res, methods = 'POST, OPTIONS') {
  const origin = req.headers?.origin;
  const allowed = getAllowedOrigins();
  if (origin && allowed.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else if (!origin) {
    // Non-browser / same-origin requests
    res.setHeader('Access-Control-Allow-Origin', 'https://dsaflow.app');
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Key');
}

export function handlePreflight(req, res, allowedMethods = ['POST']) {
  setCorsHeaders(req, res, [...allowedMethods, 'OPTIONS'].join(', '));
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return true;
  }
  if (!allowedMethods.includes(req.method)) {
    res.status(405).json({ error: `Method not allowed. Use ${allowedMethods.join(' or ')}.` });
    return true;
  }
  return false;
}

export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

export function safeTimingEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies admin secret strictly from Authorization header, X-Admin-Key header, or POST body.
 * Never reads secrets from URL query strings.
 */
export function verifyAdminRequest(req) {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    return { authorized: false, status: 503, error: 'ADMIN_SECRET is not configured on the server.' };
  }
  const authHeader = req.headers?.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerKey = typeof req.headers?.['x-admin-key'] === 'string' ? req.headers['x-admin-key'].trim() : '';
  const bodyKey = typeof req.body?.key === 'string' ? req.body.key.trim() : '';
  const provided = bearer || headerKey || bodyKey;
  if (!provided || !safeTimingEqual(provided, adminSecret)) {
    return { authorized: false, status: 401, error: 'Unauthorized. Invalid admin credentials.' };
  }
  return { authorized: true };
}

export function isProduction() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
}

export function ensureObjectBody(req) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return {};
  }
  return req.body;
}
