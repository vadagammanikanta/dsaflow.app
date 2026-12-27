import { PLAN_AMOUNT_PAISE, PLAN_CURRENCY, PLAN_ID } from '../shared/constants.js';
import { requireAuth } from './_lib/auth.js';
import { getAdminDb } from './_lib/firebase.js';
import { handlePreflight } from './_lib/http.js';
import { createRazorpayOrder } from './_lib/payment.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const decoded = await requireAuth(req, res);
  if (!decoded) return;

  const limit = await checkRateLimit({
    namespace: 'payment_create_order',
    key: decoded.uid,
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  applyRateLimitHeaders(res, limit);
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Too many order requests. Please wait a few minutes.' });
  }

  try {
    const db = getAdminDb();
    const userSnap = await db.collection('users').doc(decoded.uid).get();
    if (userSnap.exists && userSnap.data()?.isPaid === true) {
      return res.status(409).json({ error: 'Your account already has lifetime premium access.' });
    }

    // Price, currency, and user identity are ALWAYS determined server-side.
    const { order, keyId } = await createRazorpayOrder({
      uid: decoded.uid,
      email: decoded.email || '',
    });

    await db.collection('payment_orders').doc(order.id).set({
      orderId: order.id,
      uid: decoded.uid,
      email: decoded.email || '',
      plan: PLAN_ID,
      amount: PLAN_AMOUNT_PAISE,
      currency: PLAN_CURRENCY,
      status: 'created',
      createdAt: Date.now(),
    });

    return res.status(200).json({
      success: true,
      orderId: order.id,
      amount: PLAN_AMOUNT_PAISE,
      currency: PLAN_CURRENCY,
      keyId,
    });
  } catch (err) {
    console.error('[create-order] Error:', err.message);
    return res.status(502).json({ error: 'Unable to initiate payment order. Please try again.' });
  }
}
