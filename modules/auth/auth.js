// ═══════════════════════════════════════════════════════════════════
//  dsaflow.app — Authentication Module
//  Fail-closed Firebase Auth + Firestore (no insecure passwordless
//  production fallback, no client-side payment entitlement writes).
// ═══════════════════════════════════════════════════════════════════

// Firebase compat SDK is loaded via index.html and declared in eslint.config.js.

const FIREBASE_CONFIG = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "AIzaSyAXGDzwz77q2l2Wm4HwE9rQwJQ2jXXLMEY",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "dsa-flow-546f4.firebaseapp.com",
  databaseURL: import.meta.env?.VITE_FIREBASE_DATABASE_URL || "https://dsa-flow-546f4-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "dsa-flow-546f4",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "dsa-flow-546f4.firebasestorage.app",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "947997229343",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "1:947997229343:web:9c145ec6ed6464e0c9f02a",
  measurementId: import.meta.env?.VITE_FIREBASE_MEASUREMENT_ID || "G-P0NB6W0PD9",
};

import { FREE_ACCESS_MODE } from '../../shared/constants.js';

const TRIAL_DURATION_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'dsaflow_user_v1';
const ALLOW_DEMO_AUTH = Boolean(import.meta.env?.DEV) && import.meta.env?.VITE_ALLOW_DEMO_AUTH === 'true';

let _firebaseReady = false;
let _auth = null;
let _db = null;

function tryInitFirebase() {
  if (typeof firebase === 'undefined') return false;
  if (!FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey === 'YOUR_API_KEY') return false;
  try {
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    _auth = firebase.auth();
    _db = firebase.firestore();
    _firebaseReady = true;
    return true;
  } catch (e) {
    console.warn('[dsaflow.app] Firebase init failed:', e.message);
    return false;
  }
}

function assertFirebaseReady() {
  if (!tryInitFirebase()) {
    throw new Error('Authentication service is currently unavailable. Please check your connection and try again.');
  }
}

function mapFirebaseAuthError(e) {
  switch (e?.code) {
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/wrong-password':
      return 'Incorrect password.';
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/invalid-email':
      return 'Invalid email format.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/email-already-in-use':
      return 'Email already registered. Please sign in.';
    default:
      return e?.message || 'Authentication failed. Please try again.';
  }
}

async function fetchUserProfile(uid, fallbackUser = null) {
  assertFirebaseReady();
  const snap = await _db.collection('users').doc(uid).get();
  if (snap.exists) {
    const data = snap.data();
    saveLocalUser(data);
    return data;
  }
  if (fallbackUser) {
    const profile = {
      uid,
      name: fallbackUser.displayName || (fallbackUser.email ? fallbackUser.email.split('@')[0] : 'Student'),
      email: fallbackUser.email || '',
      trialExpiry: Date.now() + TRIAL_DURATION_MS,
      isPaid: false,
    };
    saveLocalUser(profile);
    return profile;
  }
  return null;
}

/* ═══ SIGN UP ═══════════════════════════════════════════════════════ */
export async function signUp({ name, email, phone, password }) {
  email = email.trim().toLowerCase();
  phone = phone.replace(/\D/g, '');
  if (phone.length < 10) throw new Error('Enter a valid WhatsApp number (min 10 digits).');

  assertFirebaseReady();
  try {
    const cred = await _auth.createUserWithEmailAndPassword(email, password);
    await cred.user.updateProfile({ displayName: name });
    const uid = cred.user.uid;
    const now = Date.now();
    const trialExpiry = now + TRIAL_DURATION_MS;

    const userData = {
      uid,
      name,
      email,
      whatsapp: phone,
      signupDate: now,
      trialExpiry,
      isPaid: false,
      paymentId: null,
      paymentDate: null,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    await _db.collection('users').doc(uid).set(userData);
    saveLocalUser({ ...userData, createdAt: new Date(now).toISOString() });
    return { ...userData, createdAt: new Date(now).toISOString() };
  } catch (e) {
    throw new Error(mapFirebaseAuthError(e), { cause: e });
  }
}

/* ═══ SIGN IN (Fail-closed in production) ═══════════════════════════ */
export async function signIn({ email, password }) {
  email = email.trim().toLowerCase();

  if (!tryInitFirebase()) {
    if (ALLOW_DEMO_AUTH) {
      const stored = getLocalUser();
      if (stored && stored.email === email) return stored;
    }
    throw new Error('Authentication service is unavailable. Please check your internet connection and try again.');
  }

  try {
    const cred = await _auth.signInWithEmailAndPassword(email, password);
    return await fetchUserProfile(cred.user.uid, cred.user);
  } catch (e) {
    throw new Error(mapFirebaseAuthError(e), { cause: e });
  }
}

/* ═══ CUSTOM TOKEN LOGIN ════════════════════════════════════════════ */
export async function loginWithCustomToken(token) {
  assertFirebaseReady();
  try {
    const cred = await _auth.signInWithCustomToken(token);
    return await fetchUserProfile(cred.user.uid, cred.user);
  } catch (e) {
    console.error('[dsaflow.app] Custom token login failed:', e);
    throw new Error('Failed to securely login. Please try again.', { cause: e });
  }
}

/* ═══ REFRESH USER PROFILE FROM AUTHORITATIVE FIRESTORE DOC ═════════ */
export async function refreshCurrentUserFromCloud() {
  if (!tryInitFirebase() || !_auth?.currentUser) {
    return null;
  }
  try {
    return await fetchUserProfile(_auth.currentUser.uid, _auth.currentUser);
  } catch (e) {
    console.warn('[dsaflow.app] Failed to refresh user profile from Firestore:', e.message);
    return null;
  }
}

/* ═══ FIREBASE ID TOKEN FOR AUTHENTICATED API CALLS ════════════════ */
export async function getAuthIdToken(forceRefresh = false) {
  if (!tryInitFirebase() || !_auth?.currentUser) {
    return null;
  }
  try {
    return await _auth.currentUser.getIdToken(forceRefresh);
  } catch {
    return null;
  }
}

/* ═══ SIGN OUT ════════════════════════════════════════════════════════ */
export async function signOut() {
  if (_firebaseReady && _auth) {
    try { await _auth.signOut(); } catch { /* ignore */ }
  }
  clearLocalUser();
}

/* ═══ PASSWORD RESET ═════════════════════════════════════════════════ */
export async function resetPassword(email) {
  email = email.trim().toLowerCase();
  assertFirebaseReady();
  await _auth.sendPasswordResetEmail(email);
  return true;
}

/* ═══ AUTH STATE ══════════════════════════════════════════════════════ */
export function getCurrentUser() { return getLocalUser(); }

export function subscribeToAuthState(callback) {
  if (!tryInitFirebase()) {
    callback(null);
    return () => {};
  }
  return _auth.onAuthStateChanged(async (fbUser) => {
    if (!fbUser) {
      clearLocalUser();
      callback(null);
      return;
    }
    try {
      const profile = await fetchUserProfile(fbUser.uid, fbUser);
      callback(profile);
    } catch {
      callback(getLocalUser());
    }
  });
}

export function getTrialInfo(userOverride = null) {
  const user = userOverride || getLocalUser();
  if (!user) return null;

  let expiry = user.trialExpiry;
  if (!expiry && user.signupDate) {
    expiry = user.signupDate + TRIAL_DURATION_MS;
  }
  if (!expiry && user.createdAt) {
    const t = new Date(user.createdAt).getTime();
    if (!Number.isNaN(t)) expiry = t + TRIAL_DURATION_MS;
  }
  if (!expiry) {
    expiry = 0; // Fail closed instead of granting infinite trial when missing
  }

  const remaining = expiry - Date.now();
  const isPaid = Boolean(user.isPaid);
  if (FREE_ACCESS_MODE) {
    return {
      isActive: false,
      remaining: 0,
      isPaid,
      isFreeTier: true,
      hasAccess: true,
    };
  }
  return {
    isActive: remaining > 0,
    remaining: Math.max(0, remaining),
    isPaid,
    isFreeTier: false,
    hasAccess: isPaid || remaining > 0,
  };
}

/* ═══ CLOUD SYNC (never writes privileged entitlement fields) ═══════ */
export async function syncProgressToCloud(uid, appState) {
  if (!tryInitFirebase() || !uid || !appState || !_auth?.currentUser || _auth.currentUser.uid !== uid) {
    return;
  }
  try {
    await _db.collection('users').doc(uid).set({
      completedLessons: appState.completedLessons || [],
      solvedProblems: appState.solvedProblems || {},
      bookmarkedProblems: appState.bookmarkedProblems || {},
      patternProgress: appState.patternProgress || {},
      patternNotes: appState.patternNotes || {},
      quizHighScore: appState.quizHighScore || 0,
      selectedLanguage: appState.selectedLanguage || 'javascript',
      activeDifficulty: appState.activeDifficulty || 'all',
      activeLessonId: appState.activeLessonId || 'language-syntax',
      dayStreak: appState.dayStreak || 1,
      lastActiveDate: appState.lastActiveDate || '',
      interviewDate: appState.interviewDate || null,
      notes: appState.notes || {},
      potdSolved: appState.potdSolved || {},
      potdStreak: appState.potdStreak || 0,
      potdLastDate: appState.potdLastDate || null,
      earnedBadges: appState.earnedBadges || [],
      leaderboardName: appState.leaderboardName || '',
      avatarAccent: appState.avatarAccent || 'amber',
      notifEnabled: Boolean(appState.notifEnabled),
      weeklyScores: appState.weeklyScores || {},
      bestStreak: Math.max(Number(appState.bestStreak) || 1, Number(appState.dayStreak) || 1),
      daysAwayOnReturn: Number(appState.daysAwayOnReturn) || 0,
      dailyMinutes: Number(appState.dailyMinutes) || 60,
      targetCompanies: Array.isArray(appState.targetCompanies) ? appState.targetCompanies : [],
      placementResult: appState.placementResult || null,
      placementDismissed: Boolean(appState.placementDismissed),
      hintsUsed: appState.hintsUsed || {},
      dailyMissionDone: appState.dailyMissionDone || {},
      approachNotes: appState.approachNotes || {},
      solveTimes: appState.solveTimes || {},
      mockRoundsCompleted: Number(appState.mockRoundsCompleted) || 0,
      revisionQueue: Array.isArray(appState.revisionQueue) ? appState.revisionQueue : [],
      mistakeJournal: Array.isArray(appState.mistakeJournal) ? appState.mistakeJournal : [],
      lastSynced: Date.now(),
    }, { merge: true });
  } catch (e) {
    console.warn('Failed to sync progress:', e.message);
  }
}

export async function loadProgressFromCloud(uid) {
  if (!tryInitFirebase() || !uid) return null;
  try {
    const doc = await _db.collection('users').doc(uid).get();
    if (doc.exists) return doc.data();
  } catch (e) {
    console.warn('Failed to load progress:', e.message);
  }
  return null;
}

/* ═══ LOCAL CACHE HELPERS ════════════════════════════════════════════ */
function saveLocalUser(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
}
function getLocalUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function clearLocalUser() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}

/* ═══ SUPPORT TICKETS ══════════════════════════════════════════════════ */
export async function createSupportTicket({ name, email, subject, message }) {
  const token = await getAuthIdToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch('/api/support-ticket', {
    method: 'POST',
    headers,
    body: JSON.stringify({ name, email, subject, message }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }
  return true;
}

export async function getSupportTickets(adminKey) {
  if (!adminKey) {
    throw new Error('Admin credentials are required to retrieve support tickets.');
  }
  const res = await fetch('/api/admin-action', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify({ action: 'GET_SUPPORT_TICKETS' }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }
  return data.tickets || [];
}

export async function resolveSupportTicket(ticketId, adminKey) {
  if (!adminKey) {
    throw new Error('Admin credentials are required to resolve support tickets.');
  }
  const res = await fetch('/api/admin-action', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify({ action: 'RESOLVE_SUPPORT_TICKET', ticketId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }
  return Boolean(data.success);
}
