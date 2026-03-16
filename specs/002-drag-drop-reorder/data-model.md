# Data Model: Doit — Drag-and-Drop Goal Reordering

**Phase**: 1 — Design
**Date**: 2026-03-15
**Feature**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)
**Builds on**: [Feature 001 data model](../001-doit-initial-setup/data-model.md)

## Unchanged from Feature 001

The `Goal` entity schema is **unchanged**. No new fields are added to persisted goal objects.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | `string` | Required; UUID v4; unique | Stable identifier |
| `title` | `string` | Required; 1–100 chars trimmed | Goal description |
| `endDate` | `string` | Required; ISO 8601 `YYYY-MM-DD` | Target completion date |
| `status` | `"active" \| "completed"` | Required; one-way transition | Lifecycle state |
| `createdAt` | `string` | Required; ISO 8601 UTC datetime | Creation timestamp; used as sort fallback |

Derived computed values (`daysLeft`, `isUrgent`, `isOverdue`, `displayDaysLabel`, `displayEndDate`) and state transitions are unchanged.

---

## New Entity: GoalOrder

Represents the user-defined sequence of goal IDs for each column. Stored separately from goal data in `localStorage` under the key `doit_order`.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `active` | `string[]` | Required; each element is a valid goal `id`; no duplicates | Ordered list of active goal IDs, first-to-last in display order |
| `completed` | `string[]` | Required; each element is a valid goal `id`; no duplicates | Ordered list of completed goal IDs, first-to-last in display order |

**Example object**:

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

**Empty / initial state**:

```json
{ "active": [], "completed": [] }
```

---

## Updated Application State

```
AppState
├── goals: Goal[]              — raw array (unordered, as stored in doit_goals)
├── order: GoalOrder           — { active: string[], completed: string[] }
└── storageAvailable: boolean  — set once at startup; never mutated
```

---

## Updated Sorting Algorithm

### `listActive()` — new behaviour

```text
1. Read goals = all Goal objects with status "active"
2. Read order.active = ordered ID array from doit_order
3. For each id in order.active:
     if a goal with that id exists in goals → include it in output, in order
4. Append any active goals whose id is NOT in order.active (sorted by createdAt ascending)
   ← backward-compatible fallback for goals created before this feature
5. Return the resulting ordered array
```

### `listCompleted()` — new behaviour (symmetric)

```text
1. Read goals = all Goal objects with status "completed"
2. Read order.completed = ordered ID array from doit_order
3. For each id in order.completed:
     if a goal with that id exists in goals → include it in output, in order
4. Append any completed goals whose id is NOT in order.completed (sorted by createdAt ascending)
5. Return the resulting ordered array
```

---

## Order Maintenance Rules

| Event | Effect on GoalOrder |
|-------|---------------------|
| **Drag-and-drop reorder** | The dragged goal's ID is removed from its current position in the relevant array and inserted at the new position; `doit_order` is written. |
| **New goal created** | Goal ID is appended to `order.active`. Existing positions are unchanged. |
| **Goal moved to completed** | Goal ID is removed from `order.active` and appended to `order.completed`. |
| **Goal deleted** | Goal ID is removed from whichever array contains it. |
| **`doit_order` key absent or corrupted** | Fall back to `{ active: [], completed: [] }`; `listActive()`/`listCompleted()` use `createdAt` sort (feature 001 behaviour). |

---

## Invariants

- Every ID in `order.active` MUST correspond to an existing `active` Goal in `doit_goals`. Reconciliation on load removes stale IDs (goals deleted while offline or by another tab).
- Every ID in `order.completed` MUST correspond to an existing `completed` Goal. Same reconciliation applies.
- No ID appears in both `order.active` and `order.completed` simultaneously.
- `GoalOrder` is always written atomically — partial writes MUST NOT occur.
