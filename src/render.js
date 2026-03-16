import { differenceInCalendarDays, parseISO, format } from 'date-fns';
import { URGENCY_THRESHOLD_DAYS, completeGoal, deleteGoal } from './goals.js';
import { initDrag } from './drag.js';

/**
 * Compute derived display values for a goal.
 * @param {object} goal
 * @returns {{ daysLeft: number, isUrgent: boolean, isOverdue: boolean, displayDaysLabel: string, displayEndDate: string }}
 */
function computeDerived(goal) {
  const daysLeft = differenceInCalendarDays(parseISO(goal.endDate), new Date());
  const isOverdue = daysLeft < 0;
  const isUrgent = daysLeft <= URGENCY_THRESHOLD_DAYS;
  let displayDaysLabel;
  if (isOverdue) {
    displayDaysLabel = 'Overdue';
  } else if (daysLeft === 0) {
    displayDaysLabel = 'Today';
  } else {
    displayDaysLabel = `${daysLeft}d left`;
  }
  const displayEndDate = format(parseISO(goal.endDate), 'd MMM yyyy');
  return { daysLeft, isUrgent, isOverdue, displayDaysLabel, displayEndDate };
}

/**
 * Build the HTML for a single active goal card.
 * @param {object} goal
 * @returns {string}
 */
function buildActiveCard(goal) {
  const { isUrgent, displayDaysLabel, displayEndDate } = computeDerived(goal);
  const urgentClass = isUrgent ? ' doit-urgent' : '';
  return `
    <div class="card mb-3${urgentClass}" data-goal-id="${goal.id}">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start">
          <div class="doit-drag-handle" aria-hidden="true">⠿</div>
          <div class="form-check">
            <input class="form-check-input doit-complete-check" type="checkbox" id="check-${goal.id}" data-goal-id="${goal.id}" />
            <label class="form-check-label fw-semibold" for="check-${goal.id}">${escapeHtml(goal.title)}</label>
          </div>
          <span class="badge bg-secondary ms-2 text-nowrap">${escapeHtml(displayDaysLabel)}</span>
        </div>
        <div class="text-muted small mt-1">Due: ${escapeHtml(displayEndDate)}</div>
        <div class="doit-actions mt-2 d-none gap-2" id="actions-${goal.id}">
          <button class="btn btn-sm btn-success doit-btn-complete" id="btn-complete-${goal.id}" data-goal-id="${goal.id}">Move to Completed</button>
          <button class="btn btn-sm btn-danger doit-btn-delete" id="btn-delete-${goal.id}" data-goal-id="${goal.id}">Delete</button>
        </div>
      </div>
    </div>`;
}

/**
 * Build the HTML for a single completed goal card.
 * @param {object} goal
 * @returns {string}
 */
function buildCompletedCard(goal) {
  const { displayEndDate } = computeDerived(goal);
  return `
    <div class="card mb-3 doit-completed-card" data-goal-id="${goal.id}">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start">
          <div class="doit-drag-handle" aria-hidden="true">⠿</div>
          <span class="fw-semibold text-decoration-line-through text-muted">${escapeHtml(goal.title)}</span>
          <button class="btn btn-sm btn-danger doit-btn-delete ms-2" id="btn-delete-${goal.id}" data-goal-id="${goal.id}">Delete</button>
        </div>
        <div class="text-muted small mt-1">Due: ${escapeHtml(displayEndDate)}</div>
      </div>
    </div>`;
}

/**
 * Render active goals into the given column element.
 * @param {object[]} goals
 * @param {HTMLElement} columnEl
 * @param {Function} rerender - callback to re-render both columns
 */
export function renderActiveGoals(goals, columnEl, rerender) {
  columnEl.innerHTML = goals.map(buildActiveCard).join('');
  wireActiveCardEvents(columnEl, rerender);
  initDrag(columnEl, 'active', rerender);
}

/**
 * Render completed goals into the given column element.
 * @param {object[]} goals
 * @param {HTMLElement} columnEl
 * @param {Function} rerender - callback to re-render both columns
 */
export function renderCompletedGoals(goals, columnEl, rerender) {
  columnEl.innerHTML = goals.map(buildCompletedCard).join('');
  wireCompletedCardEvents(columnEl, rerender);
  initDrag(columnEl, 'completed', rerender);
}

/**
 * Render a friendly empty-state message inside the column element.
 * @param {HTMLElement} columnEl
 * @param {string} message
 */
export function renderEmptyState(columnEl, message) {
  columnEl.innerHTML = `<p class="text-muted fst-italic">${escapeHtml(message)}</p>`;
}

/**
 * Show the storage warning banner.
 */
export function showStorageWarning() {
  const banner = document.getElementById('storage-warning');
  if (banner) {
    banner.classList.remove('d-none');
  }
}

/**
 * Wire checkbox show/hide and action button clicks for active goal cards.
 * @param {HTMLElement} columnEl
 * @param {Function} rerender
 */
function wireActiveCardEvents(columnEl, rerender) {
  columnEl.querySelectorAll('.doit-complete-check').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      const id = checkbox.dataset.goalId;
      const actionsEl = document.getElementById(`actions-${id}`);
      if (actionsEl) {
        actionsEl.classList.toggle('d-none', !checkbox.checked);
        actionsEl.classList.toggle('d-flex', checkbox.checked);
      }
    });
  });

  columnEl.querySelectorAll('.doit-btn-complete').forEach((btn) => {
    btn.addEventListener('click', () => {
      completeGoal(btn.dataset.goalId);
      rerender();
    });
  });

  columnEl.querySelectorAll('.doit-btn-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteGoal(btn.dataset.goalId);
      rerender();
    });
  });
}

/**
 * Wire delete button clicks for completed goal cards.
 * @param {HTMLElement} columnEl
 * @param {Function} rerender
 */
function wireCompletedCardEvents(columnEl, rerender) {
  columnEl.querySelectorAll('.doit-btn-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteGoal(btn.dataset.goalId);
      rerender();
    });
  });
}

/**
 * Escape HTML to prevent XSS when inserting user-provided strings into innerHTML.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

