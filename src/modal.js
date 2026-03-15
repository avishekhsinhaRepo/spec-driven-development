import { Modal } from 'bootstrap';
import { createGoal } from './goals.js';

let modalInstance = null;
let rerenderCallback = null;

/**
 * Initialise the Add Goal modal — wires open/close and form validation.
 * @param {Function} rerender - callback to re-render both columns after a goal is added
 */
export function initModal(rerender) {
  rerenderCallback = rerender;
  const modalEl = document.getElementById('add-goal-modal');
  if (!modalEl) return;

  modalInstance = new Modal(modalEl);

  // Open modal on button click and reset form
  const addBtn = document.getElementById('add-goal-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      resetForm();
      modalInstance.show();
    });
  }

  // Submit handler
  const submitBtn = document.getElementById('add-goal-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', handleSubmit);
  }
}

/**
 * Handle the Add Goal form submission.
 */
function handleSubmit() {
  const titleInput = document.getElementById('goal-title');
  const endDateInput = document.getElementById('goal-end-date');

  const title = titleInput.value;
  const endDate = endDateInput.value;

  if (!validate(title, endDate)) return;

  createGoal({ title: title.trim(), endDate });

  modalInstance.hide();

  if (rerenderCallback) rerenderCallback();
}

/**
 * Validate form inputs. Shows inline Bootstrap error messages.
 * @param {string} title
 * @param {string} endDate
 * @returns {boolean} True if valid
 */
function validate(title, endDate) {
  let valid = true;

  const titleInput = document.getElementById('goal-title');
  const titleError = document.getElementById('goal-title-error');
  const endDateInput = document.getElementById('goal-end-date');
  const endDateError = document.getElementById('goal-end-date-error');

  // Clear previous errors
  titleInput.classList.remove('is-invalid');
  endDateInput.classList.remove('is-invalid');

  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    titleInput.classList.add('is-invalid');
    titleError.textContent = 'Please enter a goal title.';
    valid = false;
  } else if (trimmedTitle.length > 100) {
    titleInput.classList.add('is-invalid');
    titleError.textContent = 'Title must be 100 characters or fewer.';
    valid = false;
  }

  if (!endDate) {
    endDateInput.classList.add('is-invalid');
    endDateError.textContent = 'Please select an end date.';
    valid = false;
  } else {
    // Calendar-day comparison: endDate must be today or future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(endDate + 'T00:00:00');
    if (selected < today) {
      endDateInput.classList.add('is-invalid');
      endDateError.textContent = 'End date must be today or in the future.';
      valid = false;
    }
  }

  return valid;
}

/**
 * Reset the form and clear validation state.
 */
function resetForm() {
  const form = document.getElementById('add-goal-form');
  if (form) form.reset();
  const titleInput = document.getElementById('goal-title');
  const endDateInput = document.getElementById('goal-end-date');
  if (titleInput) titleInput.classList.remove('is-invalid');
  if (endDateInput) endDateInput.classList.remove('is-invalid');
}
