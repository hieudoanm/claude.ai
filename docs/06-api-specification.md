# 06 — API Specification

## Claude usage API (consumed, not owned)

- `GET /api/organizations` — list orgs; each has `uuid`/`id` and
  `capabilities`.
- `GET /api/organizations/{org}/usage` — returns the window schema;
  paid plans populate `utilization`/`resets_at`, free plans return the
  all-null template.

## Extension message contract (`lib/messages.ts`)

- Content → background/popup: usage refresh requests.
- `UsageResponse`: `{ usage?: windows, notice?: string, error?: {stage,
  status?, message} }`.

## Errors

`UsageError.stage` distinguishes `fetch` vs `parse`; parse errors embed a
shape summary (top-level keys, per-window inner shape, org capabilities).
