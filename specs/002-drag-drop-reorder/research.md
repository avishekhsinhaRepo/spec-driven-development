# Research: Doit — Drag-and-Drop Goal Reordering

**Phase**: 0 — Research
**Date**: 2026-03-15
**Feature**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

## Decision 1: Drag-and-Drop API

**Decision**: Pointer Events API (native browser) — `pointerdown`, `pointermove`, `pointerup`, and `setPointerCapture()`

**Rationale**: The Pointer Events API unifies mouse, touch, and stylus input in a single event model, satisfying FR-009 (touch device support) without a new dependency. `element.setPointerCapture(event.pointerId)` on the drag handle ensures the handle continues to receive `pointermove` and `pointerup` events even when the pointer moves outside the element, which is essential for smooth drag tracking across the full column height. All target browsers support this API: Chrome 55+, Firefox 59+, Safari 13+ (iOS 13+, 2019), Edge 79+.

**Alternatives considered**:
- **HTML5 Drag-and-Drop API** (`draggable="true"`, `dragstart`/`dragover`/`drop`): Rejected — no native touch support on iOS/Android; requires a separate touch-events polyfill (adds dependency, violates constitution IV); also fires `dragstart` on the full card element, conflicting with the drag-handle-only requirement (FR-001).
- **SortableJS library**: Considered — well-maintained, touch-compatible, and widely adopted. Rejected because constitution IV requires justifying external dependencies; the Pointer Events API achieves the same result natively with ~80 lines of well-scoped code in `drag.js`, making the dependency unjustified at this scope.
- **Touch Events API** (`touchstart`, `touchmove`, `touchend`): Rejected — does not fire for mouse input; would require dual event listeners for mouse and touch; the Pointer Events API supersedes Touch Events for new development.

---

## Decision 2: Order Storage Schema

**Decision**: Separate `doit_order` localStorage key with JSON value `{ "active": string[], "completed": string[] }` — each array is an ordered list of goal IDs for that column.

**Rationale**: Storing order as a separate key cleanly separates concerns — goal CRUD operations touch only `doit_goals`; reorder operations touch only `doit_order`. This is backward-compatible: a browser with existing goals but no `doit_order` key falls back to `createdAt` ascending sort, preserving existing behaviour exactly. On a reorder, only one write is needed (`doit_order`) rather than updating every `Goal` object, which is cheaper and simpler. The key is small (< 10 KB for 200 goals) and a single atomic JSON write.

**Alternatives considered**:
- **`sortIndex: number` field on each `Goal` object**: Rejected — every reorder requires reading all goals, updating all affected goals' `sortIndex` values, and writing the entire `doit_goals` array. More writes, more mutation complexity, and `goals.js` becomes responsible for an ordering concern that belongs to a separate layer.
- **Two separate keys `doit_active_order` / `doit_completed_order`**: Rejected — two writes per reorder (both must be updated when a goal moves columns) instead of one; no benefit over a single composite key.
- **Encoding order as array insertion order within `doit_goals`**: Rejected — the existing contract stores goals in creation order; reordering the raw array would be a breaking schema change and would confuse the goals CRUD layer.

---

## Decision 3: Horizontal Line Indicator Implementation

**Decision**: A single `<div class="doit-drop-indicator">` element is created once per column at drag-init time and repositioned using `column.insertBefore(indicator, targetCard)` during `pointermove`. The element is hidden (`display: none`) when no drag is active.

**Rationale**: Inserting the indicator at the correct DOM position between cards allows normal block layout to flow it correctly — no absolute coordinate math required. The element is created once and reused throughout the session, avoiding DOM creation/destruction at pointer-move frequency (which can fire at 60+ events/sec). The insertion logic iterates card elements in the column and inserts the indicator before the first card whose vertical midpoint is below the current pointer Y; if none, it is appended after the last card.

**Insertion algorithm**:
```text
for each cardEl in column.querySelectorAll('[data-goal-id]'):
  midY = cardEl.getBoundingClientRect().top + cardEl.offsetHeight / 2
  if pointerY < midY:
    column.insertBefore(indicator, cardEl)
    return
column.appendChild(indicator)   ← pointer is below all cards
```

**Alternatives considered**:
- **Absolutely-positioned `div` with `top` computed from `getBoundingClientRect()`**: Rejected — requires continuous position recalculation during scroll and column resize; fragile to padding/margin changes; harder to keep visually aligned without careful z-index and overflow management.
- **Creating the indicator element fresh on each `pointermove`**: Rejected — excessive DOM creation and garbage collection pressure at 60 fps; measurably degrades drag smoothness on low-end mobile.

---

## Decision 4: Dragged Card Appearance During Drag

**Decision**: The original card stays in its DOM position and is dimmed with `opacity: 0.4` via the CSS class `doit-dragging` while the drag is in progress. No floating visual clone is created.

**Rationale**: Keeping the original card in place preserves the column's layout height, which is a prerequisite for the indicator line to be positioned correctly relative to other cards during the drag. Dimming rather than hiding gives the user a visual anchor showing where the card originated. The spec explicitly requires that cards must not move during drag (FR-004, US3 AC1); this approach satisfies that with the smallest possible DOM manipulation. Dropping removes the `doit-dragging` class and triggers a full re-render (which already exists as `rerender()` in `main.js`).

**Alternatives considered**:
- **Floating clone that follows the pointer**: Considered — more visually polished. Rejected because it adds implementation complexity (cloning Bootstrap card markup, managing pointer-relative offsets, z-index stacking context with Bootstrap modals, and cleaning up the clone on drop). Given the simplicity constitution (II) and the drop indicator already communicating intent clearly, the dimmed-in-place approach is sufficient.
- **Hiding the original card (`display: none`)**: Rejected — collapses the card's space in the column, causing other cards to shift upward, which violates FR-004 (cards must not move during drag).
