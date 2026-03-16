import { readGoals, writeGoals, readOrder, writeOrder, reconcileOrder } from './store.js';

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
  const order = readOrder();
  order.active.push(goal.id);
  writeOrder(order);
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
    const order = readOrder();
    order.active = order.active.filter((oid) => oid !== id);
    order.completed.push(id);
    writeOrder(order);
  }
}

/**
 * Permanently delete a goal (active or completed).
 * @param {string} id
 */
export function deleteGoal(id) {
  const goals = readGoals().filter((g) => g.id !== id);
  writeGoals(goals);
  const order = readOrder();
  order.active = order.active.filter((oid) => oid !== id);
  order.completed = order.completed.filter((oid) => oid !== id);
  writeOrder(order);
}

/**
 * Return all active goals in user-defined order, with createdAt ascending fallback.
 * @returns {object[]}
 */
export function listActive() {
  const goals = readGoals();
  const active = goals.filter((g) => g.status === 'active');
  const order = readOrder();
  const reconciled = reconcileOrder(order, goals);
  const orderedIds = reconciled.active;
  const inOrder = orderedIds.map((id) => active.find((g) => g.id === id)).filter(Boolean);
  const remaining = active
    .filter((g) => !orderedIds.includes(g.id))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return [...inOrder, ...remaining];
}

/**
 * Return all completed goals in user-defined order, with createdAt ascending fallback.
 * @returns {object[]}
 */
export function listCompleted() {
  const goals = readGoals();
  const completed = goals.filter((g) => g.status === 'completed');
  const order = readOrder();
  const reconciled = reconcileOrder(order, goals);
  const orderedIds = reconciled.completed;
  const inOrder = orderedIds.map((id) => completed.find((g) => g.id === id)).filter(Boolean);
  const remaining = completed
    .filter((g) => !orderedIds.includes(g.id))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return [...inOrder, ...remaining];
}
