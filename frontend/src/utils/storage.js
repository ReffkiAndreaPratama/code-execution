/**
 * localStorage helpers with safe fallbacks.
 */

const PREFIX = 'cep_';

export function lsGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function lsSet(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // quota exceeded or private mode — silently ignore
  }
}

export function lsRemove(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {}
}

/**
 * Encode code + language into a URL-safe base64 string for sharing.
 */
export function encodeShare(language, code) {
  try {
    const payload = JSON.stringify({ language, code, v: 1 });
    return btoa(unescape(encodeURIComponent(payload)));
  } catch {
    return null;
  }
}

/**
 * Decode a share token back to { language, code }.
 */
export function decodeShare(token) {
  try {
    const payload = JSON.parse(decodeURIComponent(escape(atob(token))));
    if (!payload.language || !payload.code) return null;
    return payload;
  } catch {
    return null;
  }
}
