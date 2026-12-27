import { isValidEmail, normalizeEmail } from '../shared/validation.js';
import { sendTransactionalMemberEmail } from './_lib/email.js';
import { getAdminDb, hasServiceAccount } from './_lib/firebase.js';
import { ensureObjectBody, getClientIp, handlePreflight, verifyAdminRequest } from './_lib/http.js';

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
  const { action, ticketId } = body;
  const targetEmail = normalizeEmail(body.targetEmail || '');

  if (!action) {
    return res.status(400).json({ error: 'Missing action in request body.' });
  }

  try {
    const db = getAdminDb();

    if (action === 'MANUAL_UPGRADE') {
      if (!isValidEmail(targetEmail)) {
        return res.status(400).json({ error: 'A valid targetEmail is required.' });
      }

      const snapshot = await db.collection('users').where('email', '==', targetEmail).limit(1).get();
      if (snapshot.empty) {
        return res.status(404).json({ error: 'User not found with the provided email.' });
      }

      const userDoc = snapshot.docs[0];
      const now = Date.now();
      await userDoc.ref.update({
        isPaid: true,
        paymentId: 'MANUAL_UPGRADE_ADMIN',
        paymentVerified: false, // Excluded from verified revenue ledger
        paymentDate: now,
      });

      await db.collection('admin_audit_logs').add({
        action: 'MANUAL_UPGRADE',
        targetUid: userDoc.id,
        targetEmail,
        ip: getClientIp(req),
        createdAt: now,
      });

      const userData = userDoc.data() || {};
      sendTransactionalMemberEmail({
        email: targetEmail,
        name: userData.name || 'Valued Member',
        whatsapp: userData.whatsapp || 'N/A',
        paymentId: 'MANUAL_UPGRADE_ADMIN',
        type: 'premium',
      }).catch(err => console.warn('[admin-action] Manual upgrade email warning:', err.message));

      return res.status(200).json({
        success: true,
        message: `Successfully upgraded ${targetEmail} to lifetime premium (audit logged).`,
      });
    }

    if (action === 'GET_SUPPORT_TICKETS') {
      const limit = Math.min(Math.max(Number(body.limit) || 100, 1), 200);
      const snapshot = await db.collection('support_tickets').orderBy('createdAt', 'desc').limit(limit).get();
      const tickets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return res.status(200).json({ success: true, tickets });
    }

    if (action === 'RESOLVE_SUPPORT_TICKET') {
      if (!ticketId || typeof ticketId !== 'string') {
        return res.status(400).json({ error: 'Missing ticketId in request body.' });
      }

      const ticketRef = db.collection('support_tickets').doc(ticketId);
      const ticketDoc = await ticketRef.get();
      if (!ticketDoc.exists) {
        return res.status(404).json({ error: 'Ticket not found.' });
      }

      const now = Date.now();
      await ticketRef.update({ status: 'resolved', resolvedAt: now });
      await db.collection('admin_audit_logs').add({
        action: 'RESOLVE_SUPPORT_TICKET',
        ticketId,
        ip: getClientIp(req),
        createdAt: now,
      });

      return res.status(200).json({ success: true, message: `Successfully resolved ticket ${ticketId}.` });
    }

    if (action === 'GET_AUDIT_LOGS') {
      const snapshot = await db.collection('admin_audit_logs').orderBy('createdAt', 'desc').limit(50).get();
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return res.status(200).json({ success: true, logs });
    }

    return res.status(400).json({ error: 'Unknown action specified.' });
  } catch (err) {
    console.error('[admin-action] Error:', err.message);
    return res.status(500).json({ error: `Firestore error: ${err.message}` });
  }
}
