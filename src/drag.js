import { readOrder, writeOrder } from './store.js';

/**
 * Initialize drag-and-drop for goal cards within a column.
 * Uses the Pointer Events API for unified mouse + touch support.
 * @param {HTMLElement} columnEl - The column container element
 * @param {'active' | 'completed'} columnKey - Which order sub-array to update
 * @param {Function} rerender - Callback to re-render both columns
 */
export function initDrag(columnEl, columnKey, rerender) {
  // Single reusable drop indicator for this column
  const indicator = document.createElement('div');
  indicator.className = 'doit-drop-indicator';
  columnEl.appendChild(indicator);

  let dragging = null; // { card, goalId, origIndex }

  columnEl.addEventListener('pointerdown', (event) => {
    const handle = event.target.closest('.doit-drag-handle');
    if (!handle) return;

    const card = handle.closest('[data-goal-id]');
    if (!card) return;

    const cards = getCards(columnEl);
    if (cards.length <= 1) return; // Nothing to reorder

    const goalId = card.dataset.goalId;
    const origIndex = cards.indexOf(card);

    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    card.classList.add('doit-dragging');
    indicator.classList.add('visible');
    positionIndicator(event.clientY, columnEl, indicator, card);

    dragging = { card, goalId, origIndex };
  });

  columnEl.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    positionIndicator(event.clientY, columnEl, indicator, dragging.card);
  });

  columnEl.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    const { card, goalId, origIndex } = dragging;
    dragging = null;

    indicator.classList.remove('visible');
    card.classList.remove('doit-dragging');

    // Check if release is within column bounds
    const rect = columnEl.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) return; // Out of column — cancel

    const cards = getCards(columnEl);
    const newIndex = getInsertionIndex(event.clientY, cards, card);
    if (newIndex === origIndex) return; // No positional change

    // Derive complete new order from current DOM positions
    const otherIds = cards.filter((c) => c !== card).map((c) => c.dataset.goalId);
    const newOrderIds = [...otherIds];
    newOrderIds.splice(newIndex, 0, goalId);

    const order = readOrder();
    order[columnKey] = newOrderIds;
    writeOrder(order);
    rerender();
  });

  columnEl.addEventListener('pointercancel', () => {
    if (!dragging) return;
    const { card } = dragging;
    dragging = null;
    indicator.classList.remove('visible');
    card.classList.remove('doit-dragging');
  });
}

/**
 * Return all goal cards in the column in DOM order.
 * @param {HTMLElement} columnEl
 * @returns {HTMLElement[]}
 */
function getCards(columnEl) {
  return Array.from(columnEl.querySelectorAll('[data-goal-id]'));
}

/**
 * Compute 0-based insertion index among non-dragged cards based on pointer position.
 * Returns the index at which the dragged card would be inserted in the other-cards array.
 * @param {number} clientY
 * @param {HTMLElement[]} cards - All cards including the dragged one
 * @param {HTMLElement} dragged
 * @returns {number}
 */
function getInsertionIndex(clientY, cards, dragged) {
  const others = cards.filter((c) => c !== dragged);
  for (let i = 0; i < others.length; i++) {
    const rect = others[i].getBoundingClientRect();
    if (clientY < rect.top + rect.height / 2) return i;
  }
  return others.length;
}

/**
 * Move the drop indicator to the correct position in the column.
 * @param {number} clientY
 * @param {HTMLElement} columnEl
 * @param {HTMLElement} indicator
 * @param {HTMLElement} dragged
 */
function positionIndicator(clientY, columnEl, indicator, dragged) {
  const cards = getCards(columnEl).filter((c) => c !== dragged);
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (clientY < rect.top + rect.height / 2) {
      columnEl.insertBefore(indicator, card);
      return;
    }
  }
  columnEl.appendChild(indicator);
}
