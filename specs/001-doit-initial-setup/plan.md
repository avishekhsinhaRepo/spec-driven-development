# Implementation Plan: Doit — Initial Page Setup

**Branch**: `001-doit-initial-setup` | **Date**: 2026-03-15 | **Spec**: [spec.md](spec.md)  
**Input**: Feature specification from `/specs/001-doit-initial-setup/spec.md`

## Summary

Build a single-page goal tracking web app called **Doit** with a two-column layout (active goals left, completed goals right). Users add goals via a Bootstrap modal (title + end date), track days remaining, mark goals complete or delete them, and see urgency highlighting for goals due within 3 days. Data persists in browser localStorage with an in-memory fallback and warning banner when storage is unavailable. Built with vanilla JavaScript ES modules, Bootstrap 5.3.8, and date-fns for calendar-day arithmetic.

## Technical Context

**Language/Version**: JavaScript ES2022 (ES modules, `crypto.randomUUID()`)  
**Primary Dependencies**: Bootstrap 5.3.8 (UI), date-fns ^3.x (date arithmetic/formatting), Vite ^7.3.1 (dev server + bundler)  
**Storage**: Browser `localStorage` — key `doit_goals`, JSON-serialised array; in-memory fallback when unavailable  
**Testing**: None — no unit, integration, or E2E tests (constitution NON-NEGOTIABLE)  
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge — ES2022 support required); viewport ≥ 320 px  
**Project Type**: Single-page web application (no backend, no build-time server)  
**Performance Goals**: UI interactions respond in <100 ms; initial page load <2 s on a standard broadband connection  
**Constraints**: Offline-capable (no network calls), no authentication, no external APIs, mobile-first responsive (≥ 320 px)  
**Scale/Scope**: Single user per browser session; expected goal count < 200 (well within localStorage 5 MB limit)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Clean Code | ✅ PASS | Single-responsibility JS modules (`store.js`, `goals.js`, `render.js`, `modal.js`); named constants for magic values (urgency threshold, storage key, title max length) |
| II. Simple UX | ✅ PASS | Two columns, single modal, checkbox → two-button action pattern; no config required on first launch |
| III. Responsive Design | ✅ PASS | Bootstrap `col-12 col-md-6` grid for columns; Bootstrap modal is responsive by default; touch targets met via Bootstrap button sizing |
| IV. Minimal Dependencies | ✅ PASS | Only date-fns added beyond existing stack (Bootstrap + Vite); justified — `differenceInCalendarDays` cannot be reliably replicated in <5 lines of vanilla JS across DST boundaries |
| UI Component Library | ✅ PASS | Bootstrap 5.3.8 (already in `package.json`); all UI components use Bootstrap classes |
| Testing Policy | ✅ PASS | No test runner, no test files, no test dependencies |

**Post-design re-check**: ✅ PASS — Phase 1 design introduces no new dependencies or patterns beyond what is declared above.

## Project Structure

### Documentation (this feature)

```text
specs/001-doit-initial-setup/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── localstorage-schema.md   # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (repository root)

```text
index.html               # App shell — Bootstrap imports, mount point
src/
├── main.js              # Entry point — initialises app, wires modules
├── store.js             # localStorage wrapper; in-memory fallback; storage-available flag
├── goals.js             # Goal CRUD: create, complete, delete, list active/completed
├── render.js            # DOM rendering: column cards, empty states, urgency classes
├── modal.js             # Bootstrap Modal lifecycle + Add Goal form validation
└── style.css            # Pastel theme overrides (minimal — no Bootstrap duplication)
public/                  # Static assets (favicon etc.)
```

**Structure Decision**: Single-project web application. No `tests/` directory — constitution prohibits automated testing. All source lives in `src/`; `index.html` at repository root per Vite convention.

## Complexity Tracking

> No constitution violations — complexity tracking not required.
