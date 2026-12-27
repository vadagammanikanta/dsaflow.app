// Admin Stats — POST-only authenticated endpoint (never passes secret in URL query strings).
// Calculates revenue strictly from verified payment_ledger entries minus refunds.

import { getAdminDb, hasServiceAccount } from './_lib/firebase.js';
import { ensureObjectBody, handlePreflight, verifyAdminRequest } from './_lib/http.js';

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const authCheck = verifyAdminRequest(req);
  if (!authCheck.authorized) {
    return res.status(authCheck.status).json({ error: authCheck.error });
  }
  if (!hasServiceAccount()) {
    return res.status(503).json({ error: 'FIREBASE_SERVICE_ACCOUNT env variable not set.' });
  }

  const body = ensureObjectBody(req);
  const pageSize = Math.min(Math.max(Number(body.limit) || DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE);
  const cursor = typeof body.cursor === 'string' && body.cursor.trim() ? body.cursor.trim() : null;

  try {
    const db = getAdminDb();
    const now = Date.now();

    // Server-side count aggregations (avoids loading every document into memory for summary KPIs)
    const usersCol = db.collection('users');
    const [totalCountSnap, paidCountSnap, activeTrialSnap] = await Promise.all([
      usersCol.count().get(),
      usersCol.where('isPaid', '==', true).count().get(),
      usersCol.where('isPaid', '==', false).where('trialExpiry', '>', now).count().get(),
    ]);

    const totalUsers = totalCountSnap.data().count;
    const upgradedMembers = paidCountSnap.data().count;
    const freeTrialActive = activeTrialSnap.data().count;
    const freeTrialExpired = Math.max(0, totalUsers - upgradedMembers - freeTrialActive);

    // Revenue strictly from verified Razorpay payment ledger (excludes manual admin upgrades!)
    const ledgerSnap = await db.collection('payment_ledger').where('status', 'in', ['captured', 'refunded']).get();
    let grossPaise = 0;
    let refundedPaise = 0;
    let verifiedPaymentCount = 0;

    for (const doc of ledgerSnap.docs) {
      const entry = doc.data();
      if (entry.status === 'captured') {
        grossPaise += Number(entry.amount) || 0;
        verifiedPaymentCount++;
      } else if (entry.status === 'refunded') {
        refundedPaise += Number(entry.refundedAmount || entry.amount) || 0;
      }
    }
    const netRevenueInr = Math.max(0, grossPaise - refundedPaise) / 100;

    // Paginated user listing
    let userQuery = usersCol.orderBy('signupDate', 'desc').limit(pageSize + 1);
    if (cursor) {
      const cursorSnap = await usersCol.doc(cursor).get();
      if (cursorSnap.exists) {
        userQuery = userQuery.startAfter(cursorSnap);
      }
    }
    const pageSnap = await userQuery.get();
    const hasMore = pageSnap.docs.length > pageSize;
    const pageDocs = hasMore ? pageSnap.docs.slice(0, pageSize) : pageSnap.docs;
    const nextCursor = hasMore ? pageDocs[pageDocs.length - 1].id : null;

    const users = pageDocs.map(doc => {
      const d = doc.data();
      const isPaid = Boolean(d.isPaid);
      return {
        docId: doc.id,
        uid: d.uid || doc.id,
        name: d.name || 'Unknown',
        email: d.email || '',
        whatsapp: d.whatsapp || '',
        isPaid,
        paymentVerified: Boolean(d.paymentVerified),
        paymentId: d.paymentId || null,
        paymentDate: d.paymentDate ? new Date(d.paymentDate).toLocaleString('en-IN') : null,
        signupDate: d.signupDate ? new Date(d.signupDate).toLocaleString('en-IN') : null,
        status: isPaid ? 'Premium' : (d.trialExpiry && d.trialExpiry > now ? 'Trial Active' : 'Trial Expired'),
        completedLessons: d.completedLessons || [],
        quizHighScore: d.quizHighScore || 0,
        selectedLanguage: d.selectedLanguage || 'javascript',
        lastSynced: d.lastSynced ? new Date(d.lastSynced).toLocaleString('en-IN') : null,
      };
    });

    return res.status(200).json({
      summary: {
        totalUsers,
        upgradedMembers,
        verifiedPaymentCount,
        freeTrialActive,
        freeTrialExpired,
        revenue: `₹${netRevenueInr.toFixed(0)}`,
        revenuePaise: Math.max(0, grossPaise - refundedPaise),
        refundedPaise,
        generatedAt: new Date(now).toISOString(),
      },
      users,
      upgradedMembers: users.filter(u => u.isPaid),
      freeUsers: users.filter(u => !u.isPaid),
      pagination: {
        limit: pageSize,
        hasMore,
        nextCursor,
      },
    });
  } catch (err) {
    console.error('[admin-stats] Error:', err.message);
    return res.status(500).json({ error: `Firestore error: ${err.message}` });
  }
}
