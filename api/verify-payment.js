import { PLAN_AMOUNT_PAISE, PLAN_CURRENCY, PLAN_ID } from '../shared/constants.js';
import { requireAuth } from './_lib/auth.js';
import { sendTransactionalMemberEmail } from './_lib/email.js';
import { getAdminDb } from './_lib/firebase.js';
import { ensureObjectBody, handlePreflight } from './_lib/http.js';
import { fetchRazorpayPayment, getRazorpayConfig, verifyRazorpayPaymentSignature } from './_lib/payment.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const decoded = await requireAuth(req, res);
  if (!decoded) return;

  const body = ensureObjectBody(req);
  const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
  const paymentId = typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
  const signature = typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

  if (!orderId || !paymentId || !signature) {
    return res.status(400).json({ error: 'Missing required Razorpay verification fields.' });
  }

  const { keySecret } = getRazorpayConfig();
  if (!keySecret) {
    return res.status(503).json({ error: 'Payment verification is not configured on the server.' });
  }

  // 1. Verify HMAC-SHA256 signature from Razorpay Checkout
  const sigValid = verifyRazorpayPaymentSignature({
    orderId,
    paymentId,
    signature,
    secret: keySecret,
  });
  if (!sigValid) {
    return res.status(400).json({ error: 'Invalid payment signature. Payment could not be verified.' });
  }

  try {
    const db = getAdminDb();
    const orderRef = db.collection('payment_orders').doc(orderId);
    const orderSnap = await orderRef.get();

    if (!orderSnap.exists) {
      return res.status(404).json({ error: 'Payment order not found.' });
    }
    const orderData = orderSnap.data();

    // 2. Confirm order belongs to the authenticated caller
    if (orderData.uid !== decoded.uid) {
      return res.status(403).json({ error: 'Order does not belong to the authenticated user.' });
    }
    if (orderData.amount !== PLAN_AMOUNT_PAISE || orderData.currency !== PLAN_CURRENCY) {
      return res.status(400).json({ error: 'Order amount or currency mismatch.' });
    }

    // 3. Reconcile directly with Razorpay server API
    const payment = await fetchRazorpayPayment(paymentId);
    if (payment.order_id !== orderId) {
      return res.status(400).json({ error: 'Payment does not match the specified order.' });
    }
    if (payment.amount !== PLAN_AMOUNT_PAISE || payment.currency !== PLAN_CURRENCY) {
      return res.status(400).json({ error: 'Paid amount or currency does not match expected plan price.' });
    }
    if (payment.status !== 'captured' && payment.status !== 'authorized') {
      return res.status(400).json({ error: `Payment is not captured (status: ${payment.status}).` });
    }

    const now = Date.now();
    const ledgerRef = db.collection('payment_ledger').doc(paymentId);
    const userRef = db.collection('users').doc(decoded.uid);

    // 4. Atomically record verified payment ledger entry and unlock entitlement (idempotent)
    const result = await db.runTransaction(async (tx) => {
      const existingLedger = await tx.get(ledgerRef);
      const userSnap = await tx.get(userRef);

      if (existingLedger.exists && existingLedger.data()?.status === 'captured') {
        return { alreadyProcessed: true, user: userSnap.exists ? userSnap.data() : null };
      }

      tx.set(ledgerRef, {
        paymentId,
        orderId,
        uid: decoded.uid,
        email: decoded.email || orderData.email || '',
        plan: PLAN_ID,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status === 'captured' ? 'captured' : 'authorized',
        source: 'verify_payment_api',
        verifiedAt: now,
        updatedAt: now,
      }, { merge: true });

      tx.update(orderRef, {
        status: 'paid',
        paymentId,
        verifiedAt: now,
      });

      const entitlement = {
        isPaid: true,
        paymentId,
        orderId,
        paymentAmount: payment.amount,
        paymentCurrency: payment.currency,
        paymentDate: now,
        paymentVerified: true,
        refunded: false,
      };
      tx.set(userRef, entitlement, { merge: true });

      return {
        alreadyProcessed: false,
        user: { ...(userSnap.exists ? userSnap.data() : {}), ...entitlement },
      };
    });

    if (!result.alreadyProcessed) {
      sendTransactionalMemberEmail({
        email: decoded.email || result.user?.email,
        name: result.user?.name || decoded.name || 'Member',
        whatsapp: result.user?.whatsapp || 'N/A',
        paymentId,
        type: 'premium',
      }).catch(err => console.warn('[verify-payment] Confirmation email warning:', err.message));
    }

    return res.status(200).json({
      success: true,
      alreadyProcessed: result.alreadyProcessed,
      paymentId,
      orderId,
      isPaid: true,
    });
  } catch (err) {
    console.error('[verify-payment] Error:', err.message);
    return res.status(500).json({ error: 'Payment verification failed. Please contact support with your payment ID.' });
  }
}
