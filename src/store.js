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

const ORDER_KEY = 'doit_order';

/**
 * Read the order object from localStorage.
 * Falls back to { active: [], completed: [] } on absence or parse failure.
 * @returns {{ active: string[], completed: string[] }}
 */
export function readOrder() {
  if (!storageAvailable) return { active: [], completed: [] };
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (raw === null) return { active: [], completed: [] };
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.active) ||
      !Array.isArray(parsed.completed)
    ) {
      _writeOrder({ active: [], completed: [] });
      return { active: [], completed: [] };
    }
    return parsed;
  } catch {
    _writeOrder({ active: [], completed: [] });
    return { active: [], completed: [] };
  }
}

/**
 * Write the order object to localStorage.
 * Silently ignores quota errors.
 * @param {{ active: string[], completed: string[] }} order
 */
export function writeOrder(order) {
  if (!storageAvailable) return;
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  } catch {
    // Quota exceeded — silently ignore
  }
}

/**
 * Reconcile order arrays against actual goals, removing stale IDs.
 * @param {{ active: string[], completed: string[] }} order
 * @param {object[]} goals
 * @returns {{ active: string[], completed: string[] }}
 */
export function reconcileOrder(order, goals) {
  const activeIds = new Set(goals.filter((g) => g.status === 'active').map((g) => g.id));
  const completedIds = new Set(goals.filter((g) => g.status === 'completed').map((g) => g.id));
  return {
    active: order.active.filter((id) => activeIds.has(id)),
    completed: order.completed.filter((id) => completedIds.has(id)),
  };
}

function _writeOrder(order) {
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  } catch {
    // ignore — called only during error recovery
  }
}
