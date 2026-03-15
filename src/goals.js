import { readGoals, writeGoals } from './store.js';

export const STORAGE_KEY = 'doit_goals';
export const URGENCY_THRESHOLD_DAYS = 2;

/**
 * Create a new active goal and persist it.
 * @param {{ title: string, endDate: string }} params
 * @returns {object} The new goal
 */
export function createGoal({ title, endDate }) {
  const goals = readGoals();
  const goal = {
    id: crypto.randomUUID(),
    title: title.trim(),
    endDate,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  goals.push(goal);
  writeGoals(goals);
  return goal;
}

/**
 * Move an active goal to completed status.
 * @param {string} id
 */
export function completeGoal(id) {
  const goals = readGoals();
  const goal = goals.find((g) => g.id === id);
  if (goal && goal.status === 'active') {
    goal.status = 'completed';
    writeGoals(goals);
  }
}

/**
 * Permanently delete a goal (active or completed).
 * @param {string} id
 */
export function deleteGoal(id) {
  const goals = readGoals().filter((g) => g.id !== id);
  writeGoals(goals);
}

/**
 * Return all active goals ordered by createdAt ascending.
 * @returns {object[]}
 */
export function listActive() {
  return readGoals()
    .filter((g) => g.status === 'active')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/**
 * Return all completed goals ordered by createdAt ascending.
 * @returns {object[]}
 */
export function listCompleted() {
  return readGoals()
    .filter((g) => g.status === 'completed')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
