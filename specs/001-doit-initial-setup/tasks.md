# Tasks: Doit — Initial Page Setup

**Input**: Design documents from `/specs/001-doit-initial-setup/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/localstorage-schema.md ✅, quickstart.md ✅

**Tests**: None — constitution NON-NEGOTIABLE: no test runner, no test files, no test dependencies.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Exact file paths are included in every description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the project, install dependencies, and establish the foundational file structure.

- [X] T001 Install date-fns dependency and verify Vite + Bootstrap 5.3.8 in package.json
- [X] T002 [P] Create `src/store.js` placeholder (empty module export)
- [X] T003 [P] Create `src/goals.js` placeholder (empty module export)
- [X] T004 [P] Create `src/render.js` placeholder (empty module export)
- [X] T005 [P] Create `src/modal.js` placeholder (empty module export)

**Checkpoint**: All source files scaffolded and dependencies installed — implementation can begin

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented. Establishes persistence, data model, and entry-point wiring that all stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 Implement localStorage availability detection and in-memory fallback in `src/store.js` (detectStorage, storageAvailable flag, read/write/reset helpers per contracts/localstorage-schema.md)
- [X] T007 Implement Goal CRUD state management in `src/goals.js` — createGoal, completeGoal, deleteGoal, listActive, listCompleted; use `URGENCY_THRESHOLD_DAYS = 2` and `STORAGE_KEY = 'doit_goals'` named constants; integrate with store.js
- [X] T008 [P] Scaffold `index.html` — Bootstrap 5.3.8 CDN/import, two-column grid (`col-12 col-md-6`), `#active-column` and `#completed-column` mount points, `#storage-warning` banner element (hidden by default), `#add-goal-btn` button, `#add-goal-modal` Bootstrap modal markup with form fields `#goal-title` and `#goal-end-date`
- [X] T009 Wire `src/main.js` — import and initialise store.js, goals.js, render.js, modal.js at app startup; show storage warning banner if `storageAvailable === false`

**Checkpoint**: Foundation ready — Goals can be created, persisted, and retrieved; app shell renders

---

## Phase 3: User Story 1 — View Active and Completed Goals (Priority: P1) 🎯 MVP

**Goal**: Render the two-column layout with active goals (left) and completed goals (right); apply pastel theme; show empty-state messages when columns are empty.

**Independent Test**: Seed `localStorage` key `doit_goals` with two active goals and one completed goal (via browser DevTools console), then hard-refresh. Verify left column shows two goal cards with title and days-remaining count, right column shows one completed card, and the pastel theme is visible. Delete the seeded data, refresh — verify both columns show empty-state messages.

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement `renderActiveGoals(goals)` and `renderCompletedGoals(goals)` in `src/render.js` — build Bootstrap card markup per goal, show title and `displayDaysLabel` (computed from date-fns `differenceInCalendarDays` + `parseISO`), display `displayEndDate` using `format`; no checkbox or action buttons yet (added in US3)
- [X] T011 [P] [US1] Implement `renderEmptyState(columnEl, message)` helper in `src/render.js` — inserts a friendly message paragraph when the goals array is empty
- [X] T012 [US1] Call `renderActiveGoals` and `renderCompletedGoals` on initial page load from `src/main.js`, passing data from `goals.js` listActive/listCompleted
- [X] T013 [US1] Apply pastel theme CSS variable overrides in `src/style.css` — `--bs-body-bg: #f8f4ff`, active card `#e8f4fd`, completed card `#edfaef`, primary button `#a78bfa`, app name accent `#f472b6`

**Checkpoint**: US1 fully functional — two-column layout renders with seeded data and pastel theme; empty states visible when no goals exist

---

## Phase 4: User Story 2 — Add a New Goal (Priority: P2)

**Goal**: The "Add Goal" button opens a Bootstrap modal with a validated form; successful submission creates a goal in the active column and closes the modal.

**Independent Test**: Open the app with no existing goals. Click "Add Goal" — modal opens. Submit with empty title — validation error shown, modal stays open. Submit with a past date — validation error shown. Submit "Learn piano" with a date 30 days from today — modal closes, goal card appears in the left column with correct title and days-remaining count. Refresh — goal persists.

### Implementation for User Story 2

- [X] T014 [US2] Implement Bootstrap Modal lifecycle in `src/modal.js` — programmatic `new Modal(modalEl)` (not `data-bs-toggle`); open on `#add-goal-btn` click with form reset; `hide()` after successful submit; import `Modal` from `bootstrap`
- [X] T015 [US2] Implement form validation in `src/modal.js` — validate title non-empty, title ≤ 100 chars, end date non-empty, end date not in the past (calendar-day comparison); display inline Bootstrap validation messages using `data-model.md` error strings; prevent submission on failure
- [X] T016 [US2] On valid form submit in `src/modal.js` — call `createGoal({ title, endDate })` from `goals.js`, then trigger a full re-render of both columns via `src/render.js`

**Checkpoint**: US2 fully functional — goals can be created through the modal with full validation; new goals appear immediately; data persists on refresh

---

## Phase 5: User Story 3 — Complete or Delete a Goal (Priority: P3)

**Goal**: Active goal cards include a checkbox; checking it reveals "Move to Completed" and "Delete" action buttons. Completed goal cards show only a "Delete" button.

**Independent Test**: With at least two active goals, check the checkbox on one — "Move to Completed" and "Delete" buttons appear. Click "Move to Completed" — goal moves to right column and disappears from left. Check the checkbox on the second — click "Delete" — goal disappears entirely. On a completed card, click "Delete" — goal removed from right column.

### Implementation for User Story 3

- [X] T017 [US3] Add checkbox markup and hidden action buttons (`#btn-complete-{id}`, `#btn-delete-{id}`) to active goal card template in `src/render.js`; wire checkbox `change` event to show/hide action buttons for that card
- [X] T018 [US3] Wire "Move to Completed" button click in `src/render.js` — call `completeGoal(id)` from `goals.js` then re-render both columns
- [X] T019 [US3] Wire "Delete" button click on active cards in `src/render.js` — call `deleteGoal(id)` from `goals.js` then re-render both columns
- [X] T020 [US3] Add Delete-only button to completed goal card template in `src/render.js` (no checkbox, no Move button); wire click to `deleteGoal(id)` then re-render both columns

**Checkpoint**: US3 fully functional — complete goal workflow (add → view → complete → delete) operates correctly; state persists across refresh

---

## Phase 6: User Story 4 — Deadline Highlighting (Priority: P4)

**Goal**: Active goal cards due within 3 calendar days (i.e., `daysLeft <= 2` including overdue) display a visually distinct urgency highlight; completed cards never show urgency styling.

**Independent Test**: Create two goals — one due tomorrow, one due in 10 days. Verify the near-deadline card has amber background `#fff3cd` and amber border `#f8b84e`; the far-future card has no urgency styling. Set an existing goal's `endDate` to yesterday via DevTools, refresh — card shows "Overdue" label instead of days count, and urgency highlight is active.

### Implementation for User Story 4

- [X] T021 [US4] Compute `daysLeft`, `isUrgent`, `isOverdue`, and `displayDaysLabel` in `src/render.js` using `differenceInCalendarDays(parseISO(goal.endDate), new Date())` and `URGENCY_THRESHOLD_DAYS = 2`; apply urgency CSS class (`doit-urgent`) to active goal card when `isUrgent === true`
- [X] T022 [US4] Add `.doit-urgent` CSS rule in `src/style.css` — background `#fff3cd`, border `1px solid #f8b84e`; ensure the class is only applied to active cards, never completed cards

**Checkpoint**: US4 fully functional — urgency highlighting fires correctly for ≤ 2 days remaining and overdue goals; completed cards are unaffected

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements spanning all user stories — storage warning banner, responsive behaviour, and final manual verification per quickstart.md.

- [X] T023 [P] Implement storage warning banner visibility in `src/render.js` — show `#storage-warning` (Bootstrap `.alert-warning.alert-dismissible`) when `storageAvailable === false` from `store.js`; hide when `true`
- [X] T024 [P] Verify responsive layout — confirm `col-12 col-md-6` grid stacks columns correctly on viewport < 768 px; adjust Bootstrap classes in `index.html` if needed
- [X] T025 Run full manual verification checklist from `specs/001-doit-initial-setup/quickstart.md` — confirm all items pass in Chrome and one additional browser (Firefox or Safari)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — **BLOCKS all user stories**
- **User Stories (Phases 3–6)**: All depend on Phase 2 completion
  - Can proceed sequentially in priority order (P1 → P2 → P3 → P4)
  - Later stories build on earlier ones (US3 requires rendered cards from US1/US2)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no story dependencies
- **US2 (P2)**: Can start after Phase 2 — independent of US1; requires `goals.js` createGoal (Phase 2)
- **US3 (P3)**: Depends on US1 (card markup) and US2 (goal creation for test data); add checkbox/buttons to existing card template
- **US4 (P4)**: Depends on US1 (card render pipeline); `daysLeft` computation can be added to the existing render function

### Within Each User Story

- Render tasks ([US1] T010, T011) before wiring (T012)
- Modal lifecycle (T014) before validation (T015) before submit handler (T016)
- Card template updates (T017) before button wiring (T018–T020)
- Compute derived values (T021) before CSS rules (T022)

### Parallel Opportunities Per Story

**Phase 1 (Setup)**:
- T002, T003, T004, T005 — all file creation tasks can run in parallel

**Phase 2 (Foundational)**:
- T006 (store.js) and T008 (index.html) can run in parallel
- T007 (goals.js) depends on T006; T009 (main.js) depends on T006 + T007 + T008

**Phase 3 (US1)**:
- T010 and T011 can run in parallel (both in render.js but separate functions)
- T013 (style.css) can run in parallel with T010/T011

**Phase 7 (Polish)**:
- T023 and T024 can run in parallel (different files)

---

## Parallel Execution Examples

### Phase 1 — Scaffold placeholders together

```
Task T002: Create src/store.js placeholder
Task T003: Create src/goals.js placeholder
Task T004: Create src/render.js placeholder
Task T005: Create src/modal.js placeholder
```

### Phase 3 — US1 render tasks together

```
Task T010: Implement renderActiveGoals + renderCompletedGoals in src/render.js
Task T011: Implement renderEmptyState helper in src/render.js
Task T013: Apply pastel theme CSS overrides in src/style.css
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (layout + theme)
4. **STOP and VALIDATE**: Seed goals via DevTools, verify two-column render and pastel theme
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → skeleton app shell exists
2. US1 → two-column layout renders; pastel theme in place (MVP demo-able)
3. US2 → goals can be added via modal (first real interactivity)
4. US3 → complete workflow: add → complete → delete
5. US4 → urgency highlighting (visual polish on top of working app)
6. Polish → storage warning, responsive verify, full checklist sign-off

---

## Notes

- No automated tests — constitution is non-negotiable on this project
- [P] tasks = different files or independent functions with no incomplete dependencies
- Verify each story's **Independent Test** before marking its phase complete
- Commit after each task or logical group for easy bisection if needed
- `URGENCY_THRESHOLD_DAYS = 2` is a named constant (goals.js and render.js) — do not hard-code the literal `2`
- `STORAGE_KEY = 'doit_goals'` is a named constant in store.js — do not duplicate the string
- Pastel colour values are defined once in style.css via CSS custom properties — do not duplicate in JS
