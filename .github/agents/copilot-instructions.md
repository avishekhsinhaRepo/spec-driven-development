# spec-driven-development Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-03-15

## Active Technologies
- JavaScript ES2022 (ES modules, same as feature 001) + Bootstrap 5.3.8 (UI), date-fns ^3.x (dates), Vite ^7.3.1 (build) — **no new runtime dependencies** (002-drag-drop-reorder)
- Browser `localStorage` — `doit_goals` key unchanged; new `doit_order` key `{ active: string[], completed: string[] }`; in-memory fallback when unavailable (002-drag-drop-reorder)

- JavaScript ES2022 (ES modules, `crypto.randomUUID()`) + Bootstrap 5.3.8 (UI), date-fns ^3.x (date arithmetic/formatting), Vite ^7.3.1 (dev server + bundler) (001-doit-initial-setup)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

npm test && npm run lint

## Code Style

JavaScript ES2022 (ES modules, `crypto.randomUUID()`): Follow standard conventions

## Recent Changes
- 002-drag-drop-reorder: Added JavaScript ES2022 (ES modules, same as feature 001) + Bootstrap 5.3.8 (UI), date-fns ^3.x (dates), Vite ^7.3.1 (build) — **no new runtime dependencies**

- 001-doit-initial-setup: Added JavaScript ES2022 (ES modules, `crypto.randomUUID()`) + Bootstrap 5.3.8 (UI), date-fns ^3.x (date arithmetic/formatting), Vite ^7.3.1 (dev server + bundler)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
