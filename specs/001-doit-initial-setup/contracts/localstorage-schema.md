# Contract: localStorage Schema

**Interface**: Browser `localStorage`  
**Date**: 2026-03-15  
**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md) | **Data Model**: [data-model.md](../data-model.md)

## Overview

The application's only external persistence interface is the browser's `localStorage` API. This document defines the key name, value schema, and access contract that `store.js` MUST implement.

---

## Storage Key

| Key | Value type | Description |
|-----|-----------|-------------|
| `doit_goals` | JSON string | Serialised array of `Goal` objects |

No other keys are written to `localStorage` by this application. The probe key `__doit_probe__` is written and immediately removed at startup to test availability (see FR-018); it MUST NOT remain after the check.

---

## Value Schema

The value stored at `doit_goals` is a JSON-serialised `Goal[]` array. An empty state is serialised as `"[]"`.

### Goal object (JSON)

```json
{
  "id":        "string (UUID v4, e.g. \"f47ac10b-58cc-4372-a567-0e02b2c3d479\")",
  "title":     "string (1–100 chars, trimmed)",
  "endDate":   "string (ISO 8601 date, YYYY-MM-DD, e.g. \"2026-04-01\")",
  "status":    "\"active\" | \"completed\"",
  "createdAt": "string (ISO 8601 datetime UTC, e.g. \"2026-03-15T09:00:00.000Z\")"
}
```

### Full example value

```json
[
  {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "title": "Run a 5K without stopping",
    "endDate": "2026-04-01",
    "status": "active",
    "createdAt": "2026-03-15T09:00:00.000Z"
  },
  {
    "id": "a832c19d-74bb-4891-b234-1e13c4f5e680",
    "title": "Read 12 books this year",
    "endDate": "2026-12-31",
    "status": "completed",
    "createdAt": "2026-03-10T14:30:00.000Z"
  }
]
```

---

## Access Contract

### Read

```text
localStorage.getItem("doit_goals")
  → null              (no goals saved yet — treat as [])
  → "[...]"           (JSON string — parse with JSON.parse)
```

On parse failure (corrupted data), the store MUST silently reset to `[]` and re-write the empty array. It MUST NOT throw to the caller.

### Write

```text
localStorage.setItem("doit_goals", JSON.stringify(goals))
```

Write is called after every mutation (create, complete, delete). If `localStorage.setItem` throws (quota exceeded mid-session), the store MUST catch the error, set `storageAvailable = false`, and show the warning banner — but MUST NOT lose the in-memory state.

### Availability Check (at startup)

```text
try {
  localStorage.setItem("__doit_probe__", "__doit_probe__")
  localStorage.removeItem("__doit_probe__")
  storageAvailable = true
} catch {
  storageAvailable = false  → show warning banner, run in-memory only
}
```

---

## Invariants

- The array MUST always be valid JSON when written. Partial writes MUST NOT occur.
- Every object in the array MUST have all five required fields (`id`, `title`, `endDate`, `status`, `createdAt`).
- `id` values MUST be unique across the entire array.
- The array order corresponds to `createdAt` ascending (oldest first); the store MUST preserve insertion order.
- No goal object may change `status` back from `"completed"` to `"active"` (one-way transition).

---

## Failure Modes

| Scenario | Behaviour |
|----------|-----------|
| `localStorage` unavailable at startup | `storageAvailable = false`; app runs in-memory; warning banner shown |
| `localStorage.getItem` returns corrupted JSON | Silently reset to `[]`; attempt to re-write `[]` to storage |
| `localStorage.setItem` throws (quota) | Catch error; set `storageAvailable = false`; show warning banner; preserve in-memory state |
| Page refresh when `storageAvailable = false` | Goals are lost (expected behaviour; warning banner has informed the user) |
