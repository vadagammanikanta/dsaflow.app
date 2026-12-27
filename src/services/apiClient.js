import { getAuthIdToken } from '../../modules/auth/auth.js';

/**
 * Wrapper around fetch that automatically attaches the Firebase ID token when signed in.
 */
export async function apiFetch(url, options = {}) {
  const token = await getAuthIdToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(url, {
    ...options,
    headers,
  });
}

export async function apiJson(url, options = {}) {
  const res = await apiFetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
