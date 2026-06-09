import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor — unwrap data or throw with message
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

// ── Execution ─────────────────────────────────────────────────────────────────

/**
 * Run code and return execution result.
 * @param {{ language: string, code: string, input: string }} params
 */
export async function runCode(params) {
  return api.post('/run', params);
}

/**
 * Run code against test cases.
 * @param {{ language: string, code: string, testCases: TestCase[] }} params
 */
export async function runTests(params) {
  return api.post('/test', params);
}

// ── History ───────────────────────────────────────────────────────────────────

export async function fetchHistory(limit = 50) {
  return api.get('/history', { params: { limit } });
}

// ── Snippets ──────────────────────────────────────────────────────────────────

export async function fetchSnippets() {
  return api.get('/snippets');
}

export async function createSnippet(data) {
  return api.post('/snippets', data);
}

export async function updateSnippet(id, data) {
  return api.patch(`/snippets/${id}`, data);
}

export async function deleteSnippet(id) {
  return api.delete(`/snippets/${id}`);
}

export default api;
