# Quickstart: Doit — Drag-and-Drop Goal Reordering

**Date**: 2026-03-15
**Branch**: `002-drag-drop-reorder`
**Builds on**: [Feature 001 quickstart](../001-doit-initial-setup/quickstart.md)

## Prerequisites

- Node.js ≥ 18
- npm ≥ 9

## Setup

```bash
git checkout 002-drag-drop-reorder
npm install
```

## Run the Dev Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build for Production

```bash
npm run build
npm run preview
```

## Manual Verification Checklist

### Drag Handle

- [ ] Every active goal card displays a visible grip icon (drag handle) on the left or right edge
- [ ] Every completed goal card displays the same grip icon
- [ ] Dragging from anywhere on the card body (not the handle) does NOT trigger reordering
- [ ] Tapping/clicking the grip icon without dragging does NOT trigger any action

### Drag Interaction — Mouse

- [ ] Pressing the drag handle and moving the mouse begins a drag; the dragged card dims (opacity reduced)
- [ ] A horizontal line indicator appears between cards as the pointer moves through the column
- [ ] The indicator updates position as the pointer crosses the midpoint of each adjacent card
- [ ] Other cards do NOT shift or reorder while the drag is in flight
- [ ] Releasing over a valid card position completes the reorder; the card appears at the new position immediately
- [ ] Releasing outside the column boundary cancels the drag; the card returns to its original position with no reorder stored

### Drag Interaction — Touch

- [ ] Tap-and-hold the drag handle on a touch device/DevTools touch emulation begins a drag
- [ ] Drag finger through the column — drop indicator tracks correctly
- [ ] Lift finger over a valid position — card moves to the new position
- [ ] Lift finger outside the column — drag cancels; no reorder stored

### Drop Indicator

- [ ] Horizontal line appears at the top of the list when dragging above all cards
- [ ] Horizontal line appears at the bottom of the list when dragging below all cards
- [ ] Horizontal line disappears immediately when drag ends (drop or cancel)

### Persistence

- [ ] Reorder active goals; refresh the page — goals appear in the new order
- [ ] Reorder completed goals; refresh the page — completed column shows the new order
- [ ] Add a new goal after reordering — new goal appears at the bottom of the active column; existing order is preserved
- [ ] Complete an active goal after reordering — it appears at the bottom of the completed column; remaining active goals preserve their order
- [ ] Delete a goal after reordering — remaining goals in that column preserve their relative order

### Backwards Compatibility

- [ ] Clear `doit_order` from localStorage via DevTools; refresh — goals still display (using creation-date order fallback); no errors in the console
- [ ] Clear `doit_goals` entirely; refresh — both columns show empty-state messages; no console errors

### Storage-Unavailable Degradation

- [ ] Open incognito tab (localStorage unavailable) — storage warning banner shown; drag-and-drop still responds (reorder visible in session); refresh loses order (expected)

### Existing Interactions Unaffected

- [ ] Checkbox on active goal cards functions after any reordering
- [ ] "Move to Completed" button functions after any reordering
- [ ] "Delete" button on both active and completed cards functions after any reordering
- [ ] "Add Goal" modal opens and creates goals correctly after any reordering
- [ ] Urgency highlighting (amber cards) still appears correctly after reordering

## Key Files Changed by This Feature

| File | Change |
|------|--------|
| `src/drag.js` | New — Pointer Events drag controller (pointerdown / pointermove / pointerup) |
| `src/store.js` | Extended — `readOrder()` / `writeOrder()` helpers for `doit_order` key |
| `src/goals.js` | Extended — `listActive()` / `listCompleted()` sort by custom order with `createdAt` fallback |
| `src/render.js` | Extended — grip handle in card markup; calls `initDrag()` per column after render |
| `src/style.css` | Extended — `.doit-drag-handle`, `.doit-dragging`, `.doit-drop-indicator` |
