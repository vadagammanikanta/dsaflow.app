import crypto from 'node:crypto';
import { getAdminDb, hasServiceAccount } from './firebase.js';

// In-memory sliding-window buckets (fast path & local fallback).
const memoryBuckets = new Map();

function pruneExpired(now) {
  if (memoryBuckets.size < 500) return;
  for (const [k, entry] of memoryBuckets.entries()) {
    if (now >= entry.resetAt) memoryBuckets.delete(k);
  }
}

function checkMemoryLimit(bucketKey, maxRequests, windowMs, now) {
  pruneExpired(now);
  const existing = memoryBuckets.get(bucketKey);
  if (!existing || now >= existing.resetAt) {
    const entry = { count: 1, resetAt: now + windowMs };
    memoryBuckets.set(bucketKey, entry);
    return { allowed: true, remaining: maxRequests - 1, resetAt: entry.resetAt };
  }
  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }
  existing.count += 1;
  return { allowed: true, remaining: maxRequests - existing.count, resetAt: existing.resetAt };
}

function hashBucketKey(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 32);
}

/**
 * Enforce rate limit using Firestore transaction when configured,
 * falling back to in-memory sliding window when Firebase Admin is unavailable.
 */
export async function checkRateLimit({ namespace, key, maxRequests, windowMs, useFirestore = true }) {
  const now = Date.now();
  const bucketKey = `${namespace}:${key}`;

  if (useFirestore && hasServiceAccount()) {
    try {
      const db = getAdminDb();
      const ref = db.collection('rate_limits').doc(`${namespace}_${hashBucketKey(key)}`);
      return await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists || now >= (snap.data().resetAt || 0)) {
          const resetAt = now + windowMs;
          tx.set(ref, { count: 1, resetAt, updatedAt: now });
          return { allowed: true, remaining: maxRequests - 1, resetAt };
        }
        const data = snap.data();
        const count = data.count || 0;
        if (count >= maxRequests) {
          return { allowed: false, remaining: 0, resetAt: data.resetAt };
        }
        tx.update(ref, { count: count + 1, updatedAt: now });
        return { allowed: true, remaining: maxRequests - (count + 1), resetAt: data.resetAt };
      });
    } catch (err) {
      console.warn(`[rateLimit] Firestore fallback for ${namespace}:`, err.message);
    }
  }

  return checkMemoryLimit(bucketKey, maxRequests, windowMs, now);
}

export function applyRateLimitHeaders(res, result) {
  if (!result) return;
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, result.remaining ?? 0)));
  if (result.resetAt) {
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(result.resetAt / 1000)));
  }
}

export function resetMemoryRateLimits() {
  memoryBuckets.clear();
}
