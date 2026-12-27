import { getAdminAuth } from './firebase.js';

function extractBearerToken(req) {
  const header = req.headers?.authorization || '';
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

/**
 * Requires a valid Firebase ID token in Authorization: Bearer <token>.
 * Returns decoded token { uid, email, name, ... } or null (and writes 401).
 */
export async function requireAuth(req, res) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return null;
  }
  try {
    const auth = getAdminAuth();
    return await auth.verifyIdToken(token);
  } catch (err) {
    console.warn('[auth] Invalid ID token:', err.message);
    res.status(401).json({ error: 'Invalid or expired authentication session. Please sign in again.' });
    return null;
  }
}

/**
 * Optionally verifies a Firebase ID token if present; never fails the request.
 */
export async function optionalAuth(req) {
  const token = extractBearerToken(req);
  if (!token) return null;
  try {
    const auth = getAdminAuth();
    return await auth.verifyIdToken(token);
  } catch {
    return null;
  }
}
