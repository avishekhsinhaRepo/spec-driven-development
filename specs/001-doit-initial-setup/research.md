# Research: Doit — Initial Page Setup

**Phase**: 0 — Outline & Research  
**Date**: 2026-03-15  
**Feature**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

## Topics Investigated

1. date-fns v3 integration with Vite (ES module compatibility)
2. Bootstrap 5.3.8 Modal — vanilla JS API
3. `crypto.randomUUID()` for goal ID generation
4. localStorage availability detection and in-memory fallback pattern
5. Calendar-day difference calculation across DST boundaries
6. Bootstrap pastel theming approach (CSS custom properties)

---

## 1. date-fns v3 with Vite

**Decision**: Use `date-fns` v3.x imported as named ES module functions.

**Rationale**: date-fns v3 is fully ESM-first and tree-shakeable — Vite will bundle only the functions actually imported, resulting in minimal bundle overhead (~2–4 KB per function). The three functions needed are:

| Function | Purpose |
|----------|---------|
| `differenceInCalendarDays(dateLeft, dateRight)` | Calendar-day diff between end date and today (respects DST correctly) |
| `parseISO(dateString)` | Convert `YYYY-MM-DD` string from `<input type="date">` to a `Date` object |
| `format(date, pattern)` | Format end date for display on goal cards (e.g., `"d MMM yyyy"`) |

**Alternatives considered**:
- *Vanilla `Date` arithmetic*: `Math.ceil((endDate - today) / 86400000)` — rejected because it gives wrong answers across DST transitions (clocks shifting 1 hour mean a "day" is 23 h or 25 h, producing off-by-one results). The spec requires calendar days, not 24-hour periods.
- *Temporal API*: Not yet available in all target browsers without a polyfill — adds weight and complexity.
- *Luxon / day.js*: Equivalent capability but no advantage over date-fns for this narrow use case. date-fns was explicitly requested.

**Installation**: `npm install date-fns` adds it to `dependencies` (production, since it ships in the browser bundle). This is correct — it is not a dev-only tool.

---

## 2. Bootstrap 5.3.8 Modal — Vanilla JS

**Decision**: Control the modal via the `bootstrap.Modal` JavaScript class; do not use `data-bs-toggle` attributes for the open trigger (use a programmatic API instead so the submit handler can reset the form cleanly).

**Rationale**: Programmatic control lets the submit handler call `modal.hide()` after successful validation without wrestling with Bootstrap's auto-dismiss attributes, and lets the form be reset before re-opening without visible flicker.

**Pattern**:
```js
import { Modal } from 'bootstrap';

const modalEl = document.getElementById('add-goal-modal');
const modal = new Modal(modalEl);

document.getElementById('add-goal-btn').addEventListener('click', () => {
  document.getElementById('goal-form').reset();
  modal.show();
});

document.getElementById('goal-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (formIsValid()) {
    createGoal(/* ... */);
    modal.hide();
  }
});
```

**Alternatives considered**:
- *`data-bs-toggle="modal"`*: Simpler for static pages but harder to intercept for form reset and validation feedback — rejected.
- *Custom `<dialog>` element*: Native but loses all Bootstrap modal styling and animation — rejected (constitution mandates Bootstrap for all UI components).

---

## 3. Goal ID Generation

**Decision**: Use `crypto.randomUUID()` (Web Crypto API, available in all modern browsers since 2021).

**Rationale**: Native, no dependency, cryptographically unique, zero configuration.

**Alternatives considered**:
- *Incrementing integer counter*: Simple but fragile — IDs can collide if localStorage is cleared and then re-populated — rejected.
- *`uuid` npm package*: Adds a dependency for functionality the browser already provides natively — rejected (Minimal Dependencies principle).

---

## 4. LocalStorage Availability Detection

**Decision**: Wrap localStorage access in a try-catch at app startup; set a module-level `storageAvailable` boolean; expose a warning banner in the UI when `false`.

**Rationale**: `localStorage` throws a `SecurityError` in some private/incognito contexts and a `QuotaExceededError` when full. A single availability check at startup cleanly partitions the storage vs. in-memory paths.

**Pattern** (in `store.js`):
```js
function detectStorage() {
  try {
    const probe = '__doit_probe__';
    localStorage.setItem(probe, probe);
    localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export const storageAvailable = detectStorage();
```

**UI fallback**: A dismissible Bootstrap `.alert-warning` banner rendered at page top when `storageAvailable === false`. Implemented via a single `<div id="storage-warning">` in `index.html` shown/hidden by `render.js`.

**Alternatives considered**:
- *Check `typeof localStorage !== 'undefined'`*: Does not catch `SecurityError` in incognito — rejected.
- *Blocking error screen*: Breaks the app for incognito users with no recourse — rejected (spec clarification Q3 chose non-blocking).

---

## 5. Calendar-Day Urgency Calculation

**Decision**: Urgency threshold is **≤ 2 days remaining** after today (i.e., `differenceInCalendarDays(endDate, today) <= 2`) to capture goals due today (0), tomorrow (1), or the day after (2) — which matches "within 3 days" inclusive of today.

**Rationale**: `differenceInCalendarDays(parseISO(goal.endDate), new Date())` returns:
- Negative: overdue
- 0: due today
- 1: due tomorrow
- 2: due in 2 days
- 3+: not urgent

So the condition `daysLeft <= 2` correctly fires for today, tomorrow, and the day after — which collectively represent "within 3 days" inclusive of today as specified.

**Named constant** (in `goals.js`):
```js
const URGENCY_THRESHOLD_DAYS = 2;
```

---

## 6. Pastel Theme Approach

**Decision**: Override Bootstrap CSS custom properties (CSS variables) in `src/style.css` to set a pastel palette. Do not write custom component CSS; only override tokens.

**Rationale**: Bootstrap 5.3 exposes all colour values as CSS custom properties (`--bs-primary`, `--bs-card-bg`, etc.). Overriding variables at `:root` keeps the custom CSS minimal and non-duplicative, fully complying with the constitution's Clean Code and Minimal Dependencies principles.

**Planned palette**:
| Role | Value | Usage |
|------|-------|-------|
| Background | `#f8f4ff` | Page background (soft lavender-white) |
| Active column | `#e8f4fd` | Card background for active goals (pastel blue) |
| Completed column | `#edfaef` | Card background for completed goals (pastel green) |
| Urgency highlight | `#fff3cd` + border `#f8b84e` | Overrides Bootstrap `.bg-warning-subtle`-like treatment (pastel amber) |
| Button primary | `#a78bfa` | "Add Goal" button (pastel purple) |
| App name accent | `#f472b6` | "doit" logotype accent (pastel pink) |

**Alternatives considered**:
- *Custom per-component CSS classes*: More control but duplicates Bootstrap — rejected (constitution).
- *Sass variable overrides at build time*: Requires `sass` dev dependency and a Vite Sass plugin — over-engineering for a palette-only change — rejected.

---

## Summary of Decisions

| Topic | Decision | Key Reason |
|-------|----------|-----------|
| Date library | date-fns v3, named imports | DST-safe calendar diff; ESM tree-shakeable |
| Modal control | Programmatic `bootstrap.Modal` | Clean form reset + submit handling |
| Goal IDs | `crypto.randomUUID()` | Native, no dependency |
| Storage fallback | try-catch probe → warning banner | Non-blocking, honest (spec Q3) |
| Urgency threshold | `daysLeft <= 2` | Correctly maps "within 3 days inclusive" |
| Theming | CSS custom property overrides only | Minimal, non-duplicative |

All NEEDS CLARIFICATION items resolved. No blockers for Phase 1.
