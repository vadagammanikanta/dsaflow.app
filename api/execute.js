import { executeOnWandbox } from './_lib/compiler.js';
import { ensureObjectBody, getClientIp, handlePreflight } from './_lib/http.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const limit = await checkRateLimit({
    namespace: 'execute',
    key: getClientIp(req),
    maxRequests: 30,
    windowMs: 60 * 1000,
    useFirestore: false,
  });
  applyRateLimitHeaders(res, limit);
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Compiler rate limit exceeded. Please wait a minute and retry.' });
  }

  const body = ensureObjectBody(req);
  const { language, code, driver, stdin } = body;

  const result = await executeOnWandbox({ language, code, driver, stdin });
  return res.status(result.statusCode).json(result.body);
}
