# Implementation Plan: Doit — Drag-and-Drop Goal Reordering

**Branch**: `002-drag-drop-reorder` | **Date**: 2026-03-15 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-drag-drop-reorder/spec.md`

## Summary

Add drag-and-drop reordering to both goal columns in the Doit app using the native **Pointer Events API** — no new runtime dependency. Each goal card gains a visible grip-icon drag handle; dragging from it allows the user to reorder goals within the active or completed column. A horizontal line indicator marks the drop position during the drag; existing cards do not move while the drag is in flight. The custom order is stored in a new `doit_order` localStorage key (separate from the existing `doit_goals` key) and restored on page load. In-memory degradation matches the existing storage-unavailable behaviour.

## Technical Context

**Language/Version**: JavaScript ES2022 (ES modules, same as feature 001)
**Primary Dependencies**: Bootstrap 5.3.8 (UI), date-fns ^3.x (dates), Vite ^7.3.1 (build) — **no new runtime dependencies**
**Storage**: Browser `localStorage` — `doit_goals` key unchanged; new `doit_order` key `{ active: string[], completed: string[] }`; in-memory fallback when unavailable
**Testing**: None — no unit, integration, or E2E tests (constitution NON-NEGOTIABLE)
**Target Platform**: Modern web browsers (Chrome 55+, Firefox 59+, Safari 13+, Edge 79+); mobile and desktop (≥ 320 px)
**Project Type**: Single-page web application (no backend, no build-time server)
**Performance Goals**: Drag tracking responds at native pointer-event rate (≥ 60 fps); no perceptible lag during `pointermove`
**Constraints**: Offline-capable (no network calls); Pointer Events API requires Safari 13+ (iOS 13+, released 2019 — within target browser support)
**Scale/Scope**: Same as feature 001 — single user per session; goal count < 200

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Clean Code | ✅ PASS | Drag logic isolated in new `src/drag.js` module; named constants for all thresholds; existing modules extended minimally |
| II. Simple UX | ✅ PASS | Grip icon is universally understood; horizontal line indicator; no new modals or dialogs; reorder completes in a single gesture |
| III. Responsive Design | ✅ PASS | Pointer Events API unifies mouse and touch; drag handle sized to ≥ 44 × 44 px on mobile; layout tested at ≥ 320 px |
| IV. Minimal Dependencies | ✅ PASS | Pointer Events API is native browser — zero new dependencies; SortableJS rejected because native API is sufficient at this scope |
| UI Component Library | ✅ PASS | Card layout, handle icon, and indicator styled with Bootstrap utilities; Bootstrap version unchanged |
| Testing Policy | ✅ PASS | No test runner, no test files, no test dependencies |

**Post-design re-check**: ✅ PASS — Phase 1 introduces no new dependencies or patterns beyond what is declared above.

## Project Structure

### Documentation (this feature)

```text
specs/002-drag-drop-reorder/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── localstorage-schema.md   # Phase 1 output (doit_order key contract)
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code Changes

```text
src/
├── drag.js      # NEW — Pointer Events drag-and-drop controller; initialised per column
├── store.js     # MODIFIED — add readOrder() / writeOrder() helpers for doit_order key
├── goals.js     # MODIFIED — listActive() and listCompleted() sort by custom order array
├── render.js    # MODIFIED — add grip handle to card markup; call initDrag() per column
└── style.css    # MODIFIED — drag handle, doit-dragging opacity, drop indicator line
```

`index.html` is unchanged. `main.js` is unchanged — `rerender()` already passes goal arrays to render functions; the new sorting in `goals.js` is transparent to the call site.

## Complexity Tracking

> No constitution violations — complexity tracking not required.
