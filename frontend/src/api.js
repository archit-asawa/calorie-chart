// api.js — centralized fetch functions for the Calorie Tracker backend

const BASE_URL = 'http://localhost:5000/api';

/**
 * Generic fetch wrapper — throws on non-2xx responses.
 * @param {string} path
 * @param {RequestInit} options
 */
async function apiFetch(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

/** GET /api/foods — returns full food database */
export async function getFoods() {
  return apiFetch('/foods');
}

/** POST /api/foods/scan — simulates AI scan, returns random food with scaled nutrients */
export async function scanFood() {
  return apiFetch('/foods/scan', { method: 'POST' });
}

/**
 * POST /api/log — logs a food entry
 * @param {string} foodName
 * @param {number} grams
 * @returns {{ entry: object, totals: object }}
 */
export async function addLog(foodName, grams) {
  return apiFetch('/log', {
    method: 'POST',
    body: JSON.stringify({ foodName, grams })
  });
}

/**
 * DELETE /api/log/:id — removes a log entry
 * @param {string} id
 * @returns {{ totals: object }}
 */
export async function deleteLog(id) {
  return apiFetch(`/log/${id}`, { method: 'DELETE' });
}

/** GET /api/log — returns current dailyLog array and aggregate totals */
export async function getLog() {
  return apiFetch('/log');
}

/** GET /api/goals — returns the three goal presets */
export async function getGoals() {
  return apiFetch('/goals');
}
