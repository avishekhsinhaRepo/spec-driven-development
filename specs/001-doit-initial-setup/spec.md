# Feature Specification: Doit — Initial Page Setup

**Feature Branch**: `001-doit-initial-setup`  
**Created**: 2026-03-15  
**Status**: Draft  
**Input**: User description: "initial page setup - this application should be a goal tracking web app called 'doit'. There should be two columns - a left one where current goals are shown, along with how many days left the user has to achieve the goal, and a right one where completed goals are. Each goal can be 'checked' using a checkbox, and then either moved to the completed column or permanently deleted. To add new goals, a user can click on a button to open a new goal form in a modal (title and end date fields). Goals reaching their end date (within 3 days) are highlighted. Let's use a modern light theme with fun pastel colours."

## Overview

**Doit** is a lightweight, browser-based goal tracking application. It provides a single-page view split into two panels: active goals (left) and completed goals (right). Users can add goals with a title and target date, track how many days remain, mark goals complete, and permanently remove goals they no longer need. Goals approaching their deadline are visually highlighted to prompt action.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Active and Completed Goals (Priority: P1)

A user opens the Doit app and immediately sees two clearly labelled columns. The left column lists all active goals, each showing the goal title and the number of days remaining until the target date. The right column shows all goals that have been marked complete.

**Why this priority**: The two-column layout is the core information architecture of the app. Without it nothing else is usable. It is also independently deliverable as a static layout that proves the visual design.

**Independent Test**: Seed the app with two active goals and one completed goal. Verify both columns render with correct content, including the days-remaining count, and that the visual theme (light, pastel) is applied.

**Acceptance Scenarios**:

1. **Given** the app has active goals, **When** the page loads, **Then** each active goal is shown in the left column with its title and days-remaining count.
2. **Given** the app has completed goals, **When** the page loads, **Then** each completed goal is shown in the right column.
3. **Given** no goals exist in a column, **When** the page loads, **Then** that column displays a friendly empty-state message.

---

### User Story 2 — Add a New Goal (Priority: P2)

A user wants to record a new personal goal. They click the "Add Goal" button, which opens a modal form. They enter a goal title and select a target end date, then submit. The new goal immediately appears in the active-goals column with the correct days-remaining count.

**Why this priority**: Goal creation is the primary data-entry action. Without it the app has no content. It can be demonstrated end-to-end independently of the completion/deletion flow.

**Independent Test**: Open the app with no existing goals. Click "Add Goal", fill in a title and a future date, submit. Verify the new goal card appears in the left column showing the correct title and days-remaining figure. Verify the modal closes after submission.

**Acceptance Scenarios**:

1. **Given** the modal is open, **When** the user submits a title and a future end date, **Then** the modal closes and the goal appears in the active column.
2. **Given** the modal is open, **When** the user submits without a title, **Then** a validation message is shown and the goal is not created.
3. **Given** the modal is open, **When** the user submits without an end date, **Then** a validation message is shown and the goal is not created.
4. **Given** the modal is open, **When** the user submits a date in the past, **Then** a validation message is shown and the goal is not created.
5. **Given** the modal is open, **When** the user clicks Cancel or the close button, **Then** the modal closes and no goal is created.

---

### User Story 3 — Complete or Delete a Goal (Priority: P3)

A user has finished a goal. They check the checkbox on the goal card. Two action buttons appear (or become enabled): "Move to Completed" and "Delete". Choosing "Move to Completed" transfers the goal to the right column. Choosing "Delete" permanently removes the goal from the app.

**Why this priority**: This story delivers the core workflow loop. It builds directly on Stories 1 and 2 and is independently testable once active goals exist.

**Independent Test**: With at least two active goals, check the checkbox on one. Click "Move to Completed" — verify it moves to the right column and is removed from the left. Check the checkbox on the second. Click "Delete" — verify it disappears entirely and does not appear in either column.

**Acceptance Scenarios**:

1. **Given** a goal is unchecked, **When** the user checks its checkbox, **Then** action controls (Move to Completed, Delete) become available for that goal.
2. **Given** a goal's checkbox is checked, **When** the user clicks "Move to Completed", **Then** the goal moves from the active column to the completed column.
3. **Given** a goal's checkbox is checked, **When** the user clicks "Delete", **Then** the goal is permanently removed from both columns and the view.
4. **Given** a goal is in the completed column, **When** the page is viewed, **Then** the goal shows a Delete button but no checkbox or Move action.
5. **Given** a completed goal's Delete button is clicked, **Then** the goal is permanently removed from the completed column and the app.

---

### User Story 4 — Deadline Highlighting (Priority: P4)

A user glances at their active goals and can instantly spot which ones are due within 3 days. Those goals are visually distinguished from the rest — a different pastel background, border, or badge — without obscuring any goal information.

**Why this priority**: Urgency cueing is a key differentiator of the app; however it is a visual enhancement on top of the core list and is independently addable to an already-functional goal list.

**Independent Test**: Create two goals — one due in 1 day and one due in 10 days. Verify the near-deadline goal has a distinct visual treatment and the far-future goal does not.

**Acceptance Scenarios**:

1. **Given** an active goal whose end date is today, tomorrow, or the day after tomorrow, **When** the active column renders, **Then** that goal card displays urgency highlighting (distinctive pastel colour, badge, or border).
2. **Given** an active goal whose end date is 3 or more days away, **When** the active column renders, **Then** that goal card shows no urgency highlighting.
3. **Given** a highlighted goal is completed, **When** it moves to the completed column, **Then** the urgency highlighting is no longer shown.

---

### Edge Cases

- What happens when a goal's end date is today? It must be treated as 0 days remaining and highlighted as urgent.
- What happens when a goal's end date has already passed? The days-remaining indicator must show "Overdue" (or equivalent) and urgency highlighting must remain active.
- What happens when there are many goals and the column scrolls? Both columns must remain independently scrollable without breaking the two-column layout on any viewport width.
- What happens when a very long goal title is entered? Titles are capped at 100 characters; the form MUST reject longer input with a validation message.
- What happens when local storage is unavailable (e.g., private/incognito mode) or full? A non-blocking warning banner must be shown; the app must continue working in-memory for the current session.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The page MUST display two side-by-side columns — "Active Goals" (left) and "Completed Goals" (right).
- **FR-002**: Each active goal card MUST show the goal title and the number of days remaining until the end date.
- **FR-003**: The page MUST include an "Add Goal" button that opens a modal form.
- **FR-004**: The modal form MUST contain a required "Title" text field and a required "End Date" date picker.
- **FR-005**: The modal MUST validate that both fields are filled, that the title does not exceed 100 characters, and that the end date is not in the past before allowing submission.
- **FR-006**: Submitting a valid form MUST close the modal and immediately display the new goal in the active column.
- **FR-007**: Each active goal card MUST include a checkbox.
- **FR-008**: Checking a goal's checkbox MUST reveal or enable two actions: "Move to Completed" and "Delete".
- **FR-009**: "Move to Completed" MUST transfer the goal to the completed column and remove it from the active column.
- **FR-010**: "Delete" MUST permanently remove the goal from the application.
- **FR-011**: Goals whose end date falls within 3 calendar days (inclusive of today) MUST display urgency highlighting distinct from non-urgent goals.
- **FR-012**: Goals whose end date has already passed MUST also display urgency highlighting and show an "Overdue" indicator in place of a days-remaining count.
- **FR-013**: Completed goals MUST be rendered as read-only; they MUST NOT show a checkbox, but MUST display a Delete button to allow permanent removal from the completed column.
- **FR-014**: Both columns MUST display a friendly empty-state message when they contain no goals.
- **FR-015**: The application MUST be usable across mobile (≥ 320 px), tablet, and desktop viewport widths.
- **FR-016**: The visual design MUST use a modern light theme with a pastel colour palette consistent with the constitution's Bootstrap 5.3.x mandate.
- **FR-017**: Goal data MUST persist across page refreshes within the same browser session (browser local storage is the assumed persistence mechanism).
- **FR-018**: If local storage is unavailable or full, the application MUST display a non-blocking warning banner informing the user that data will not persist, and MUST continue to function normally in-memory for the current session.

### Key Entities

- **Goal**: Represents a single user objective. Attributes: unique identifier, title (text), end date (date), status (active / completed), creation timestamp.

## Assumptions

- No user authentication is required; all goals belong to the single browser session.
- "Days remaining" is calculated as the number of full calendar days between today and the end date (not hours).
- Goals are listed in creation order (oldest first, newest last) in both columns; no automatic reordering, urgency-based sorting, or filtering controls are required in this feature.
- Data persists in browser local storage; no backend or server-side storage is required.
- The completed column is append-only; completed goals cannot be un-completed in this initial feature.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can add a new goal (open modal, fill form, submit) in under 30 seconds.
- **SC-002**: Active goals with end dates within 3 days are visually distinguishable from non-urgent goals without requiring any user action.
- **SC-003**: The two-column layout is fully functional and readable on a 320 px wide mobile viewport without horizontal scrolling.
- **SC-004**: A user can complete the full workflow — add goal, view it, mark it complete, verify it in the completed column — in under 60 seconds.
- **SC-005**: Goals persist in the active and completed columns after a full page refresh.
- **SC-006**: All form validation errors are presented clearly enough that a first-time user can correct them without external guidance.

## Clarifications

### Session 2026-03-15

- Q: Should completed goals be permanently deletable, or are they read-only records that can never be removed? → A: Yes — completed goals can be deleted via a Delete button on the completed card (no checkbox required).
- Q: Should goals be reordered or grouped within the active column (e.g., urgency-first)? → A: No — creation order only; no automatic reordering or grouping.
- Q: What should happen when local storage is unavailable or full? → A: Show a non-blocking warning banner; app continues to function in-memory for the session but data won't persist across refreshes.
- Q: Should there be a maximum character length on the goal title? → A: 100 characters maximum.
