import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';
import { storageAvailable } from './store.js';
import { listActive, listCompleted } from './goals.js';
import { renderActiveGoals, renderCompletedGoals, renderEmptyState, showStorageWarning } from './render.js';
import { initModal } from './modal.js';

function rerender() {
  const activeColumn = document.getElementById('active-column');
  const completedColumn = document.getElementById('completed-column');

  const activeGoals = listActive();
  const completedGoals = listCompleted();

  if (activeGoals.length === 0) {
    renderEmptyState(activeColumn, 'No active goals yet. Add one to get started!');
  } else {
    renderActiveGoals(activeGoals, activeColumn, rerender);
  }

  if (completedGoals.length === 0) {
    renderEmptyState(completedColumn, 'No completed goals yet. Keep going!');
  } else {
    renderCompletedGoals(completedGoals, completedColumn, rerender);
  }
}

// Show storage warning banner if localStorage is unavailable
if (!storageAvailable) {
  showStorageWarning();
}

// Wire up the modal, passing the rerender callback
initModal(rerender);

// Initial render
rerender();


