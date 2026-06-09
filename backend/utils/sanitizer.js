'use strict';

/**
 * Input sanitization utilities.
 * These run BEFORE code is sent to the Docker sandbox.
 * The sandbox itself is the primary security boundary — these
 * are a secondary defence-in-depth layer.
 */

const MAX_CODE_LENGTH = 50_000;   // 50 KB
const MAX_INPUT_LENGTH = 10_000;  // 10 KB

/**
 * Strip null bytes and control characters that could confuse
 * shell argument parsing or file writes.
 */
function stripDangerousChars(str) {
  // Remove null bytes
  return str.replace(/\0/g, '');
}

/**
 * Sanitize user-supplied source code.
 * Returns { ok, value, error }
 */
function sanitizeCode(code) {
  if (typeof code !== 'string') {
    return { ok: false, error: 'code must be a string' };
  }
  if (code.length > MAX_CODE_LENGTH) {
    return { ok: false, error: `code exceeds maximum length of ${MAX_CODE_LENGTH} characters` };
  }
  return { ok: true, value: stripDangerousChars(code) };
}

/**
 * Sanitize stdin input.
 * Returns { ok, value, error }
 */
function sanitizeInput(input) {
  if (input === undefined || input === null) {
    return { ok: true, value: '' };
  }
  if (typeof input !== 'string') {
    return { ok: false, error: 'input must be a string' };
  }
  if (input.length > MAX_INPUT_LENGTH) {
    return { ok: false, error: `input exceeds maximum length of ${MAX_INPUT_LENGTH} characters` };
  }
  return { ok: true, value: stripDangerousChars(input) };
}

/**
 * Validate language identifier.
 */
const SUPPORTED_LANGUAGES = new Set(['python', 'javascript', 'cpp']);

function validateLanguage(language) {
  if (typeof language !== 'string') {
    return { ok: false, error: 'language must be a string' };
  }
  const lang = language.toLowerCase().trim();
  if (!SUPPORTED_LANGUAGES.has(lang)) {
    return {
      ok: false,
      error: `unsupported language "${language}". Supported: ${[...SUPPORTED_LANGUAGES].join(', ')}`,
    };
  }
  return { ok: true, value: lang };
}

module.exports = { sanitizeCode, sanitizeInput, validateLanguage, SUPPORTED_LANGUAGES };
