# Quickstart: Doit — Initial Page Setup

**Date**: 2026-03-15  
**Branch**: `001-doit-initial-setup`

## Prerequisites

- Node.js ≥ 18 (for `crypto.randomUUID()` in the Vite dev environment)
- npm ≥ 9

## Setup

```bash
# 1. Clone and switch to the feature branch
git clone <repo-url>
cd spec-driven-development
git checkout 001-doit-initial-setup

# 2. Install dependencies (Bootstrap 5.3.8, date-fns, Vite)
npm install
```

## Run the Dev Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in a modern browser. The app hot-reloads on file changes.

## Build for Production

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

## Manual Verification Checklist

Since this project has no automated tests, verify the following in the browser after each change:

### Layout & Theme
- [ ] Two columns side by side on desktop; stacked on mobile (< 768 px)
- [ ] Pastel colour scheme applied to page background, cards, and buttons
- [ ] Both columns show a friendly empty-state message when no goals exist

### Add Goal
- [ ] "Add Goal" button opens the modal
- [ ] Form resets each time the modal opens
- [ ] Submitting with empty title shows a validation error
- [ ] Submitting with a past end date shows a validation error
- [ ] Submitting with a title > 100 chars shows a validation error
- [ ] Valid submission closes modal and goal appears in the Active column
- [ ] Days-remaining count is correct for the chosen end date

### Urgency Highlighting
- [ ] A goal due today or within 2 days shows the amber urgency highlight
- [ ] A goal due 3+ days away shows no highlight
- [ ] An overdue goal shows "Overdue" label and urgency highlight

### Complete & Delete
- [ ] Checking a goal's checkbox reveals "Move to Completed" and "Delete" buttons
- [ ] "Move to Completed" moves the goal to the right column; it disappears from the left
- [ ] Completed goals have no checkbox or Move button; only a Delete button
- [ ] "Delete" on an active goal removes it entirely
- [ ] "Delete" on a completed goal removes it from the right column

### Persistence
- [ ] Refresh the page — all active and completed goals are still present
- [ ] Open in a private/incognito browser tab — a warning banner appears at the top indicating data won't persist; app still functions within the session

## Key Files

| File | Purpose |
|------|---------|
| `index.html` | App shell with Bootstrap imports and mount point |
| `src/main.js` | Entry point — wires all modules at startup |
| `src/store.js` | localStorage read/write + in-memory fallback |
| `src/goals.js` | Goal CRUD and state management |
| `src/render.js` | DOM rendering — columns, cards, empty states, urgency |
| `src/modal.js` | Add Goal modal lifecycle and form validation |
| `src/style.css` | Pastel theme CSS variable overrides |

## Dependencies

| Package | Version | Role |
|---------|---------|------|
| `bootstrap` | `^5.3.8` | UI components (grid, modal, cards, buttons) |
| `date-fns` | `^3.x` | Calendar-day arithmetic and date formatting |
| `vite` | `^7.3.1` | Dev server and bundler (dev only) |
