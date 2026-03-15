const STORAGE_KEY = 'doit_goals';

export let storageAvailable = false;

// Detect localStorage availability at startup
try {
  localStorage.setItem('__doit_probe__', '__doit_probe__');
  localStorage.removeItem('__doit_probe__');
  storageAvailable = true;
} catch {
  storageAvailable = false;
}

/**
 * Read goals array from localStorage (or return [] on failure/absence).
 * @returns {object[]}
 */
export function readGoals() {
  if (!storageAvailable) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    return JSON.parse(raw);
  } catch {
    // Corrupted data — silently reset
    _write([]);
    return [];
  }
}

/**
 * Write goals array to localStorage.
 * If setItem throws (quota), sets storageAvailable to false.
 * @param {object[]} goals
 */
export function writeGoals(goals) {
  if (!storageAvailable) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch {
    storageAvailable = false;
  }
}

/**
 * Reset localStorage to an empty array.
 */
export function resetGoals() {
  if (!storageAvailable) return;
  try {
    localStorage.setItem(STORAGE_KEY, '[]');
  } catch {
    storageAvailable = false;
  }
}

function _write(goals) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch {
    // ignore — called only during error recovery
  }
}
