// User-scoped localStorage helpers to prevent cross-account data contamination.

export function getScopedKey(baseKey, uid) {
  const scope = uid && typeof uid === 'string' && uid.trim() ? uid.trim() : 'anon';
  return `${baseKey}_${scope}`;
}

export function readScopedJson(baseKey, uid, fallback = null) {
  try {
    const raw = localStorage.getItem(getScopedKey(baseKey, uid));
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeScopedJson(baseKey, uid, value) {
  try {
    localStorage.setItem(getScopedKey(baseKey, uid), JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function readScopedString(baseKey, uid, fallback = '') {
  try {
    const val = localStorage.getItem(getScopedKey(baseKey, uid));
    return val === null ? fallback : val;
  } catch {
    return fallback;
  }
}

export function writeScopedString(baseKey, uid, value) {
  try {
    localStorage.setItem(getScopedKey(baseKey, uid), String(value ?? ''));
  } catch {
    // ignore
  }
}

export function removeScopedKey(baseKey, uid) {
  try {
    localStorage.removeItem(getScopedKey(baseKey, uid));
  } catch {
    // ignore
  }
}

export const STORAGE_KEYS = Object.freeze({
  APP_STATE: 'dsaflow_app_state',
  AI_HISTORY: 'dsaflow_ai_history',
  AI_CUSTOM_KEY: 'dsaflow_custom_api_key',
  AI_DAILY_USAGE: 'dsaflow_ai_daily_usage',
  AI_AUTOSPEAK: 'dsaflow_ai_autospeak',
  VFS: 'dsaflow_vfs',
  IDE_ACTIVE_FILE: 'dsaflow_ide_active_file',
  IMPORTED_PROBLEMS: 'dsaflow_imported_problems',
});
