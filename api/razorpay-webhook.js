import { PLAN_AMOUNT_PAISE, PLAN_CURRENCY, PLAN_ID } from '../shared/constants.js';
import { getAdminDb } from './_lib/firebase.js';
import { handlePreflight } from './_lib/http.js';
import { getRazorpayConfig, verifyRazorpayWebhookSignature } from './_lib/payment.js';

async function readRawBody(req) {
  if (typeof req.rawBody === 'string') return req.rawBody;
  if (Buffer.isBuffer(req.rawBody)) return req.rawBody.toString('utf8');
  if (typeof req.body === 'string') return req.body;
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret) {
    return res.status(503).json({ error: 'RAZORPAY_WEBHOOK_SECRET is not configured.' });
  }

  const signature = req.headers?.['x-razorpay-signature'];
  const rawBody = await readRawBody(req);

  if (!verifyRazorpayWebhookSignature({ rawBody, signature, secret: webhookSecret })) {
    return res.status(400).json({ error: 'Invalid webhook signature.' });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }

  const eventId = req.headers?.['x-razorpay-event-id'] || event.event_id || `${event.event}_${event.created_at}`;
  const eventType = event.event;

  try {
    const db = getAdminDb();
    const webhookRef = db.collection('webhook_events').doc(String(eventId));

    const alreadyHandled = await db.runTransaction(async (tx) => {
      const snap = await tx.get(webhookRef);
      if (snap.exists) return true;
      tx.set(webhookRef, {
        eventId: String(eventId),
        eventType,
        receivedAt: Date.now(),
      });
      return false;
    });

    if (alreadyHandled) {
      return res.status(200).json({ success: true, duplicate: true });
    }

    const now = Date.now();
    if (eventType === 'payment.captured') {
      const payment = event.payload?.payment?.entity;
      if (payment?.id && payment?.order_id && payment.amount === PLAN_AMOUNT_PAISE && payment.currency === PLAN_CURRENCY) {
        const orderRef = db.collection('payment_orders').doc(payment.order_id);
        const orderSnap = await orderRef.get();
        const uid = orderSnap.exists ? orderSnap.data()?.uid : payment.notes?.uid;

        await db.collection('payment_ledger').doc(payment.id).set({
          paymentId: payment.id,
          orderId: payment.order_id,
          uid: uid || null,
          email: payment.email || '',
          plan: PLAN_ID,
          amount: payment.amount,
          currency: payment.currency,
          status: 'captured',
          source: 'razorpay_webhook',
          verifiedAt: now,
          updatedAt: now,
        }, { merge: true });

        if (orderSnap.exists) {
          await orderRef.update({ status: 'paid', paymentId: payment.id, verifiedAt: now });
        }
        if (uid) {
          await db.collection('users').doc(uid).set({
            isPaid: true,
            paymentId: payment.id,
            orderId: payment.order_id,
            paymentAmount: payment.amount,
            paymentCurrency: payment.currency,
            paymentDate: now,
            paymentVerified: true,
            refunded: false,
          }, { merge: true });
        }
      }
    } else if (eventType === 'refund.processed' || eventType === 'payment.refunded') {
      const refund = event.payload?.refund?.entity;
      const payment = event.payload?.payment?.entity;
      const paymentId = refund?.payment_id || payment?.id;
      if (paymentId) {
        const ledgerRef = db.collection('payment_ledger').doc(paymentId);
        const ledgerSnap = await ledgerRef.get();
        const uid = ledgerSnap.exists ? ledgerSnap.data()?.uid : null;

        await ledgerRef.set({
          status: 'refunded',
          refundId: refund?.id || null,
          refundedAmount: refund?.amount || PLAN_AMOUNT_PAISE,
          refundedAt: now,
          updatedAt: now,
        }, { merge: true });

        if (uid) {
          await db.collection('users').doc(uid).set({
            isPaid: false,
            refunded: true,
            refundedAt: now,
          }, { merge: true });
        }
      }
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('[razorpay-webhook] Error:', err.message);
    return res.status(500).json({ error: 'Webhook processing failed.' });
  }
}
