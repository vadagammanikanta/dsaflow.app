import { runGroqChat, verifyGroqApiKey } from './_lib/ai.js';
import { optionalAuth } from './_lib/auth.js';
import { ensureObjectBody, getClientIp, handlePreflight } from './_lib/http.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const body = ensureObjectBody(req);
  const usingCustomKey = typeof body.customApiKey === 'string' && body.customApiKey.trim().length > 0;
  const user = await optionalAuth(req);
  const rateKey = user ? `uid:${user.uid}` : `ip:${getClientIp(req)}`;

  // Zero-token BYOK verification ping (skips Firestore rate-limit writes)
  if (body.action === 'verify_key') {
    const verifyLimit = await checkRateLimit({
      namespace: 'ai_key_verify',
      key: rateKey,
      maxRequests: 20,
      windowMs: 10 * 60 * 1000,
      useFirestore: false,
    });
    applyRateLimitHeaders(res, verifyLimit);
    if (!verifyLimit.allowed) {
      return res.status(429).json({ valid: false, error: 'Too many verification attempts. Wait a minute.' });
    }
    const check = await verifyGroqApiKey(body.customApiKey);
    return res.status(check.statusCode).json(check.body);
  }

  // Protect server-side Groq quota with stricter rate limiting when not using BYOK.
  const limit = await checkRateLimit({
    namespace: usingCustomKey ? 'ai_chat_byok' : 'ai_chat_server',
    key: rateKey,
    maxRequests: usingCustomKey ? 60 : 20,
    windowMs: 10 * 60 * 1000,
    useFirestore: Boolean(user && !usingCustomKey),
  });
  applyRateLimitHeaders(res, limit);
  if (!limit.allowed) {
    return res.status(429).json({
      error: 'AI rate limit reached. Please wait a few minutes or add your own Groq API key.',
    });
  }

  const result = await runGroqChat(body);
  return res.status(result.statusCode).json(result.body);
}
