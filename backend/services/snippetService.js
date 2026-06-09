'use strict';

/**
 * In-memory snippet + history store.
 * Swap the Map/Array for a real DB (SQLite, Postgres, etc.) in production.
 */

const { v4: uuidv4 } = require('uuid');

const MAX_SNIPPETS = parseInt(process.env.MAX_SNIPPETS || '1000', 10);
const MAX_HISTORY  = parseInt(process.env.MAX_HISTORY  || '500',  10);

// Map<id, Snippet>
const snippets = new Map();
// Array<HistoryEntry> — newest first
const history  = [];

// ── Snippets ─────────────────────────────────────────────────────────────────

function saveSnippet({ title, language, code }) {
  if (snippets.size >= MAX_SNIPPETS) {
    // Evict oldest
    const oldestKey = snippets.keys().next().value;
    snippets.delete(oldestKey);
  }

  const id = uuidv4();
  const snippet = {
    id,
    title: (title || 'Untitled').slice(0, 100),
    language,
    code,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  snippets.set(id, snippet);
  return snippet;
}

function getSnippet(id) {
  return snippets.get(id) || null;
}

function listSnippets() {
  return [...snippets.values()].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

function updateSnippet(id, { title, language, code }) {
  const existing = snippets.get(id);
  if (!existing) return null;
  const updated = {
    ...existing,
    ...(title    !== undefined && { title: title.slice(0, 100) }),
    ...(language !== undefined && { language }),
    ...(code     !== undefined && { code }),
    updatedAt: new Date().toISOString(),
  };
  snippets.set(id, updated);
  return updated;
}

function deleteSnippet(id) {
  return snippets.delete(id);
}

// ── History ───────────────────────────────────────────────────────────────────

function addHistory(entry) {
  if (history.length >= MAX_HISTORY) {
    history.pop(); // remove oldest
  }
  const record = {
    id: uuidv4(),
    ...entry,
    timestamp: new Date().toISOString(),
  };
  history.unshift(record); // newest first
  return record;
}

function getHistory(limit = 50) {
  return history.slice(0, Math.min(limit, 100));
}

module.exports = {
  saveSnippet,
  getSnippet,
  listSnippets,
  updateSnippet,
  deleteSnippet,
  addHistory,
  getHistory,
};
