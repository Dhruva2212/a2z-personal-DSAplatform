const API_BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export function getToken() {
  return localStorage.getItem('a2z_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('a2z_token', token);
  else localStorage.removeItem('a2z_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  register: (name, email, password) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  googleLogin: (credential) =>
    request('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    }),

  getState: () => request('/api/state'),

  saveSchedule: (schedule) =>
    request('/api/schedule', {
      method: 'PUT',
      body: JSON.stringify({ schedule }),
    }),

  toggleSolve: (problem_id, date_iso) =>
    request('/api/progress/toggle-solve', {
      method: 'POST',
      body: JSON.stringify({ problem_id, date_iso }),
    }),

  toggleRevision: (problem_id) =>
    request('/api/progress/toggle-revision', {
      method: 'POST',
      body: JSON.stringify({ problem_id }),
    }),

  saveNote: (problem_id, notes) =>
    request('/api/progress/note', {
      method: 'POST',
      body: JSON.stringify({ problem_id, notes }),
    }),

  toggleTarget: (date_iso) =>
    request('/api/activity/toggle-target', {
      method: 'POST',
      body: JSON.stringify({ date_iso }),
    }),

  addCustomProblem: (problem) =>
    request('/api/problems/custom', {
      method: 'POST',
      body: JSON.stringify(problem),
    }),
};
