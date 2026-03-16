# Feature Specification: Doit — Drag-and-Drop Goal Reordering

**Feature Branch**: `002-drag-drop-reorder`
**Created**: 2026-03-15
**Status**: Draft
**Input**: User description: "drag and drop - let's make it so that users can reorder goals by dragging and dropping them above or below other goals in the list."

## Overview

Users can personalise the order of their goals by dragging a goal card and dropping it above or below other goal cards within the same column. The reordered sequence persists so that goals appear in the user-defined order on every subsequent page load. Active goals and completed goals are each reorderable independently within their own column.

## Clarifications

### Session 2026-03-15

- Q: What should initiate a drag on a goal card — dedicated handle, full-card drag, or title-area drag? → A: Dedicated drag handle (a visible grip icon on each card; only dragging from that area initiates reorder)
- Q: What should happen when a user reorders goals but localStorage is unavailable or the write fails? → A: Silent in-memory reorder — the card moves visually for the session; no new error shown beyond the existing storage warning banner; order is lost on refresh
- Q: What form should the visual drop indicator take during a drag operation? → A: Horizontal line between cards — a visible bar appears in the gap between cards at the target drop position; existing cards do not move during the drag

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Reorder Active Goals (Priority: P1)

A user has several active goals they want to prioritise differently. They drag a goal card up or down within the active goals column and drop it in a new position. The goal card moves to that position, and the order is saved — after a page refresh, the goals still appear in the new sequence.

**Why this priority**: Reordering active goals is the core value of this feature. Active goals are the main working list, so controlling their sequence has the most immediate practical benefit. It is fully self-contained and can be demonstrated independently.

**Independent Test**: Seed the app with at least three active goals. Drag the last goal card to the top position. Verify it now appears first. Refresh the page — verify the reordered sequence is preserved.

**Acceptance Scenarios**:

1. **Given** the active column has at least two goals, **When** the user drags a goal card by its drag handle to a new position above or below another card and releases, **Then** the goal card moves to that position immediately.
2. **Given** goals have been reordered, **When** the page is refreshed, **Then** the goals appear in the user-defined order, not the original creation order.
3. **Given** the active column has exactly one goal, **When** the user attempts to drag it, **Then** no reordering occurs and the card returns to its original position.
4. **Given** a goal card is being dragged, **When** the user releases outside the column boundary, **Then** the drag is cancelled and the card returns to its original position.

---

### User Story 2 — Reorder Completed Goals (Priority: P2)

A user reviews their completed goals and wants to arrange them in a personally meaningful order. They drag completed goal cards up or down within the completed column. The sequence persists across refreshes.

**Why this priority**: Completed goals benefit from the same reordering capability, but this is secondary — it has no impact on active work and the completed column is typically consulted less frequently.

**Independent Test**: Seed the app with at least three completed goals. Drag the middle completed goal card to the bottom position. Verify it now appears last. Refresh — verify the order is preserved.

**Acceptance Scenarios**:

1. **Given** the completed column has at least two goals, **When** the user drags a completed goal card by its drag handle to a new position and releases, **Then** the card moves to that position immediately.
2. **Given** completed goals have been reordered, **When** the page is refreshed, **Then** the completed column shows goals in the user-defined order.

---

### User Story 3 — Visual Drop Indicator During Drag (Priority: P3)

While dragging a goal card, the user sees a clear visual cue — a highlighted gap or placeholder — showing exactly where the card will land if released at the current drag position.

**Why this priority**: Visual feedback directly improves usability and confidence, but the core drag-and-drop mechanics (US1, US2) can function and be evaluated without it. It is an enhancement rather than a prerequisite.

**Independent Test**: Drag any goal card slowly through the list. Verify a drop indicator appears between cards to show the insertion point, and that it updates as the card passes each adjacent card.

**Acceptance Scenarios**:

1. **Given** the user is actively dragging a goal card, **When** the card hovers between two other cards, **Then** a horizontal line appears in the gap between those two cards indicating the drop position; the other cards do not move.
2. **Given** the user is dragging a card to the top of the list, **When** the card is above all other cards, **Then** the horizontal line appears above the first card.
3. **Given** the user is dragging a card to the bottom of the list, **When** the card is below all other cards, **Then** the horizontal line appears below the last card.
4. **Given** the user cancels the drag, **When** the drag ends, **Then** the indicator line disappears and no reordering occurs.

---

### Edge Cases

- What happens when only one goal is in a column? Drag is a no-op — the card returns to its position and no order change is stored.
- What happens when the card is released outside the column boundary? The drag is cancelled and the card snaps back to its original position.
- What happens when a user reorders goals but localStorage is unavailable? The reorder takes effect visually within the session (consistent with degraded-mode behaviour for goals); no new error is shown beyond the existing storage warning banner already displayed; the order is lost on page refresh.
- What happens when a new goal is added after reordering? New goals are appended at the bottom of the active column; the existing custom order of other goals is preserved.
- What happens when a goal is moved from active to completed after reordering? It is appended at the bottom of the completed column regardless of its former active-column position.
- What happens on a touch device? Drag-and-drop works through touch gestures (tap-hold to initiate drag, drag finger to reposition, lift to drop).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each goal card MUST display a dedicated visible drag handle (e.g. a grip icon). A user MUST initiate reordering by dragging from this handle only — dragging from any other area of the card MUST NOT trigger a reorder.
- **FR-001a**: A user MUST be able to drag any goal card vertically within its column by its drag handle and drop it above or below any other card in the same column to reorder the list.
- **FR-002**: Drag-and-drop MUST be constrained to within a single column — a goal card MUST NOT be draggable between the active column and the completed column.
- **FR-003**: The reordered goal sequence MUST be persisted so that goals appear in user-defined order on every subsequent page load. When storage is unavailable (as indicated by the existing storage warning banner), the reorder MUST still take effect visually for the current session; no additional error beyond the existing banner is shown, and the order is not expected to survive a page refresh.
- **FR-004**: During a drag operation, a horizontal line MUST appear in the gap between cards to mark the target drop position. Existing cards MUST NOT shift or move while the dragged card is in flight — only the indicator line moves as the user drags past each card boundary.
- **FR-005**: When a drag is cancelled (released outside the valid drop zone or aborted), the goal card MUST return to its original position and the order MUST NOT change.
- **FR-006**: When only one goal exists in a column, drag interaction on that card MUST result in no reordering.
- **FR-007**: New goals added after any reordering MUST be appended at the bottom of the active column; existing custom positions MUST be preserved.
- **FR-008**: When an active goal is moved to the completed column, it MUST be inserted at the bottom of the completed column's current order.
- **FR-009**: Drag-and-drop MUST function on touch-capable devices (phones and tablets) as well as pointer devices (mouse, trackpad).
- **FR-010**: Existing goal card interactions — checkbox, "Move to Completed" button, "Delete" button — MUST remain fully functional after any reordering operation. These controls MUST NOT interfere with the drag handle, and the drag handle MUST NOT interfere with these controls.

### Key Entities

- **Goal order**: A user-defined sequence position stored per goal. Goals in each column are displayed in this custom sequence rather than original creation order once any reordering has occurred. New goals are appended at the end of their column; the position is updated whenever the user drags a card to a new location.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can drag a goal card to a new position and complete the reorder in a single drag-and-release action with no multi-step confirmation required.
- **SC-002**: The reordered goal list is correctly preserved and restored on every page refresh — zero goals appear out of the user-defined order.
- **SC-003**: A horizontal line indicator is visible between cards during every drag operation and relocates to the correct gap as the dragged card moves past each adjacent card boundary; no cards shift or reorder until the card is dropped.
- **SC-004**: All existing goal card interactions (checkbox toggle, Move to Completed, Delete) function without error on every card after one or more reordering operations.
- **SC-005**: Drag-and-drop operates correctly on both touch and pointer input devices — a user on a phone can reorder goals using touch gestures.

## Assumptions

- Touch drag-and-drop is in scope; implementation approach (native browser events or library) is left to the planning phase.
- Cross-column drag (active ↔ completed) is out of scope — that transition is handled by the existing "Move to Completed" button workflow.
- The custom order field replaces creation-date ordering once any reordering has occurred; goals never explicitly reordered retain their creation-order relative positions.
- Keyboard-accessible reordering (e.g., arrow-key drag) is out of scope for this feature and treated as a future enhancement.

