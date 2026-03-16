# Contract: localStorage Schema — doit_order

**Interface**: Browser `localStorage`
**Date**: 2026-03-15
**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md) | **Data Model**: [data-model.md](../data-model.md)
**Extends**: [Feature 001 localStorage contract](../../001-doit-initial-setup/contracts/localstorage-schema.md)

## Overview

This document defines the contract for the new `doit_order` localStorage key introduced by this feature. The existing `doit_goals` key contract from Feature 001 is **unchanged** — refer to the Feature 001 contract for its schema.

---

## Storage Keys (full set after this feature)

| Key | Value type | Owner | Description |
|-----|-----------|-------|-------------|
| `doit_goals` | JSON string | Feature 001 | Serialised `Goal[]` array — **unchanged** |
| `doit_order` | JSON string | **This feature** | Serialised `GoalOrder` object — see below |
| `__doit_probe__` | string (temporary) | Feature 001 | Availability probe — written and immediately removed at startup |

---

## doit_order Value Schema

The value stored at `doit_order` is a JSON-serialised `GoalOrder` object.

```json
{
  "active":    ["string (goal UUID)", "string (goal UUID)", "..."],
  "completed": ["string (goal UUID)", "string (goal UUID)", "..."]
}
```

### Full example value

```json
{
  "active": [
    "a832c19d-74bb-4891-b234-1e13c4f5e680",
    "f47ac10b-58cc-4372-a567-0e02b2c3d479"
  ],
  "completed": [
    "c91d2b4e-88aa-4f12-b456-7e14c5g6h791"
  ]
}
```

### Empty / initial state

```json
{ "active": [], "completed": [] }
```

---

## Access Contract

### Read

```text
localStorage.getItem("doit_order")
  → null        (key absent — no reordering performed yet; use createdAt fallback)
  → "{...}"     (JSON string — parse with JSON.parse)
```

On parse failure or missing `active`/`completed` fields, `store.js` MUST silently reset to `{ active: [], completed: [] }` and attempt to re-write. It MUST NOT throw to the caller.

### Write

```text
localStorage.setItem("doit_order", JSON.stringify(order))
```

Written after every drag-and-drop reorder, goal creation, goal completion, and goal deletion (to keep the ID arrays in sync). If `setItem` throws (quota exceeded), the store MUST catch the error; `storageAvailable` is already `false` in this case per the Feature 001 contract, so no new state change is required — the in-memory order array is still updated.

---

## Reconciliation on Load

Since goals can be deleted (or appear) while the order array is stale (e.g., after data manipulation via DevTools), `store.js` MUST reconcile on every read:

```text
function reconcileOrder(order, goals):
  activeIds  = new Set(goals.filter(g => g.status === "active").map(g => g.id))
  completedIds = new Set(goals.filter(g => g.status === "completed").map(g => g.id))

  order.active    = order.active.filter(id => activeIds.has(id))
  order.completed = order.completed.filter(id => completedIds.has(id))

  return order
```

Reconciliation MUST happen after reading both `doit_goals` and `doit_order`, before returning goal lists to any caller. The reconciled order MUST be written back to `doit_order` only if it differs from what was read (avoid unnecessary writes on every page load).

---

## Failure Modes

| Scenario | Behaviour |
|----------|-----------|
| `doit_order` absent (fresh install or pre-feature data) | Treat as `{ active: [], completed: [] }`; `listActive()`/`listCompleted()` fall back to `createdAt` sort — existing behaviour preserved |
| `doit_order` contains corrupted JSON | Silently reset to `{ active: [], completed: [] }`; attempt to re-write; goals are still shown via `createdAt` fallback |
| `doit_order` contains IDs not present in `doit_goals` | Reconcile: remove stale IDs silently; write reconciled value back |
| `localStorage.setItem` throws during reorder | Catch error; `storageAvailable` is already `false`; in-memory order is still updated (reorder visible for session); no new error shown |
| Page refresh when `storageAvailable = false` | Order is lost (expected; existing storage warning banner already informs the user) |
