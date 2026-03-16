# Tasks: Doit — Drag-and-Drop Goal Reordering

**Input**: Design documents from `/specs/002-drag-drop-reorder/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/localstorage-schema.md ✅, quickstart.md ✅

**Tests**: None — constitution NON-NEGOTIABLE: no test runner, no test files, no test dependencies.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Exact file paths are included in every description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Extend the storage layer and scaffold the new drag module. All subsequent phases depend on these.

- [X] T001 Extend `src/store.js` — add `ORDER_KEY = 'doit_order'` constant; implement `readOrder()` (read + parse `doit_order`, fall back to `{ active: [], completed: [] }` on absence or parse failure, silently re-write on failure); implement `writeOrder(order)` (JSON.stringify + setItem, catch quota errors without throwing); implement `reconcileOrder(order, goals)` per `contracts/localstorage-schema.md` reconciliation algorithm
- [X] T002 [P] Create `src/drag.js` placeholder (empty module export)

**Checkpoint**: Storage layer ready for order reads/writes; drag module file exists for implementation

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Update `goals.js` so that order is maintained across every mutation and both list functions return goals in user-defined sequence. This blocks ALL user story phases.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 Update `src/goals.js` — integrate order maintenance: `createGoal()` appends new ID to `order.active` then calls `writeOrder()`; `completeGoal()` removes ID from `order.active`, appends to `order.completed`, calls `writeOrder()`; `deleteGoal()` removes ID from whichever order array contains it, calls `writeOrder()`; rewrite `listActive()` and `listCompleted()` to use order-aware sort with `createdAt` ascending fallback per `data-model.md` sorting algorithm; import `readOrder`, `writeOrder`, `reconcileOrder` from `store.js` and run reconciliation inside each list function

**Checkpoint**: Foundation ready — goal mutations maintain order; `listActive()` and `listCompleted()` return goals in user-defined sequence; backward-compatible with no `doit_order` key

---

## Phase 3: User Story 1 — Reorder Active Goals (Priority: P1) 🎯 MVP

**Goal**: Users can drag an active goal card by its grip handle to reorder it within the active column; the new order is saved to `doit_order` and survives a page refresh.

**Independent Test**: Create three active goals ("A", "B", "C"). Drag goal "C" by its grip handle to the top position — verify "C" now appears first in the active column. Refresh the page — verify the order C, A, B is preserved. Drag an active goal and release outside the column boundary — verify the card snaps back and no reorder occurred.

### Implementation for User Story 1

- [X] T004 [P] [US1] Add CSS rules to `src/style.css` — `.doit-drag-handle` (grip icon `⠿`, cursor grab, min 44×44 px touch target, flex-shrink 0, pastel-compatible muted colour); `.doit-dragging` (opacity 0.4 on the card being dragged)
- [X] T005 [US1] Add `<div class="doit-drag-handle" aria-hidden="true">⠿</div>` to the active goal card template in `src/render.js` — place in the card's flex row alongside the title and badge; do NOT add pointer events to the card element itself
- [X] T006 [US1] Implement `initDrag(columnEl, columnKey, rerender)` in `src/drag.js` — on `pointerdown` on `.doit-drag-handle`: record dragged card's goal ID and current order-array index, add `doit-dragging` class to the card, call `handle.setPointerCapture(event.pointerId)`; on `pointermove`: compute new insertion index by iterating `[data-goal-id]` cards and comparing `event.clientY` to each card's vertical midpoint (algorithm from `research.md`); update in-memory order array to reflect new index; on `pointerup`: if pointer is inside column and column has >1 goal, commit reorder via `writeOrder()` and call `rerender()`; if outside column or column has 1 goal, restore original order, remove `doit-dragging`; always remove `doit-dragging` and release capture on `pointerup`
- [X] T007 [US1] Call `initDrag(activeColumnEl, 'active', rerender)` in `src/render.js` at the end of `renderActiveGoals()` after all card events are wired

**Checkpoint**: US1 fully functional — active goal cards have a visible grip handle; dragging reorders the active list immediately; order persists on refresh; out-of-column release cancels the drag

---

## Phase 4: User Story 2 — Reorder Completed Goals (Priority: P2)

**Goal**: Users can drag a completed goal card by its grip handle to reorder it within the completed column; the new order saves and persists.

**Independent Test**: Complete three goals so the completed column has entries "X", "Y", "Z". Drag "Y" by its grip handle to the bottom — verify order is X, Z, Y. Refresh — verify the completed column still shows X, Z, Y.

### Implementation for User Story 2

- [X] T008 [US2] Add `<div class="doit-drag-handle" aria-hidden="true">⠿</div>` to the completed goal card template in `src/render.js` — same markup and position as the active card handle (T005); no changes to `drag.js` required — `initDrag` is already parameterised by `columnKey`
- [X] T009 [US2] Call `initDrag(completedColumnEl, 'completed', rerender)` in `src/render.js` at the end of `renderCompletedGoals()` after all card events are wired

**Checkpoint**: US2 fully functional — completed goal cards have a grip handle; dragging reorders the completed list and persists; US1 remains unaffected

---

## Phase 5: User Story 3 — Visual Drop Indicator (Priority: P3)

**Goal**: A horizontal line appears between cards during a drag to show where the card will land if released; it tracks the pointer as the dragged card passes each adjacent card; cards do not move.

**Independent Test**: Drag any goal card slowly through the list — verify a horizontal line appears in the gap between cards and updates its position as the card crosses each adjacent card's midpoint. Verify no other cards shift during the drag. Cancel the drag (release outside column) — verify the line disappears.

### Implementation for User Story 3

- [X] T010 [P] [US3] Add `.doit-drop-indicator` CSS rule to `src/style.css` — `height: 2px`, `background-color: #a78bfa` (matches primary button accent), `margin: 4px 0`, `border-radius: 1px`, `display: none` by default; `.doit-drop-indicator.visible { display: block; }`
- [X] T011 [US3] Extend `initDrag(columnEl, columnKey, rerender)` in `src/drag.js` — on column init: create a single `<div class="doit-drop-indicator">` element and append it to `columnEl` (hidden by default); on `pointerdown`: show indicator (add `visible` class); on `pointermove`: reposition indicator using `columnEl.insertBefore(indicator, targetCard)` per the `research.md` insertion algorithm (insert before first card whose `getBoundingClientRect().top + offsetHeight / 2 > event.clientY`, else `appendChild`); on `pointerup` or cancel: remove `visible` class from indicator and leave it in the DOM for reuse

**Checkpoint**: US3 fully functional — horizontal line tracks the pointer between card midpoints during every drag; disappears cleanly on drop or cancel; no cards shift during drag

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final end-to-end verification across all user stories per the quickstart manual checklist.

- [X] T012 Run full manual verification checklist from `specs/002-drag-drop-reorder/quickstart.md` — confirm all items pass in Chrome and one additional browser (Firefox or Safari); verify touch drag on DevTools mobile emulation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
  - T001 and T002 are independent and can run in parallel
- **Foundational (Phase 2)**: Depends on T001 (needs `readOrder`/`writeOrder` from store.js) — **BLOCKS all user stories**
- **User Stories (Phases 3–5)**: All depend on Phase 2 completion
  - US1 (Phase 3): Depends on T003; T004 is parallel with T005–T007
  - US2 (Phase 4): Depends on T007 (initDrag must exist before calling it for completed column)
  - US3 (Phase 5): Depends on T006 (extends initDrag); T010 is parallel with T011
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no story dependencies; introduces `initDrag()`
- **US2 (P2)**: Depends on T006 (`initDrag` parameterised by `columnKey` — must exist); no changes to `drag.js` required beyond T006
- **US3 (P3)**: Depends on T006 (`initDrag` must exist to be extended); T010 (CSS) is parallel

### Within Each User Story

- T004 (CSS) is parallel with T005–T007 (different file)
- T005 (render markup) before T007 (render wiring) — handle must exist in DOM before initDrag is called
- T006 (drag implementation) before T007 (wiring call) — function must exist
- T010 (CSS) is parallel with T011 (same feature, different concerns)

---

## Parallel Execution Examples

### Phase 1 — Setup (run together)

```
Task T001: Extend src/store.js — readOrder / writeOrder / reconcileOrder
Task T002: Create src/drag.js placeholder
```

### Phase 3 — US1 (CSS parallel with markup + implementation)

```
Task T004: Add .doit-drag-handle and .doit-dragging to src/style.css
--- (simultaneously with T005) ---
Task T005: Add grip handle to active card template in src/render.js
```

Then sequentially: T006 → T007

### Phase 5 — US3 (CSS parallel with indicator implementation)

```
Task T010: Add .doit-drop-indicator to src/style.css
Task T011: Extend initDrag() in src/drag.js with indicator logic
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003) — **CRITICAL**
3. Complete Phase 3: User Story 1 (T004–T007)
4. **STOP and VALIDATE**: Create 3 active goals, drag to reorder, verify persistence on refresh
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → goal ordering is persisted correctly; existing interactivity continues to work with no visible change (backward-compatible)
2. US1 → active goals can be dragged to reorder (MVP demo-able)
3. US2 → completed goals gain the same capability (symmetric, low-effort)
4. US3 → horizontal drop indicator added (visual polish round)
5. T012 → full cross-browser manual verification sign-off
