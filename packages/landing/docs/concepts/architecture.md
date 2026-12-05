---
title: Architecture
order: 20
---

# Architecture

Claude Usage Widget is a small Manifest V3/V2 extension — two entries, one
same-origin API chain, no build-time framework.

## Entries

| Entry     | Role                                                                                                 |
| --------- | ---------------------------------------------------------------------------------------------------- |
| `content` | Runs only on claude.ai: fetches usage, mounts the shadow-DOM widget, handles refresh + toggle events |
| `popup`   | Toolbar UI: full usage details, manual refresh, enable/disable toggle                                |

There is no background service worker doing work — the content script owns the
feature end to end.

## Usage API chain (`features/usage-widget/usage.ts`)

```
GET claude.ai/api/organizations
        │  → pick the active org id
        ▼
GET claude.ai/api/organizations/{id}/usage
        │  → { five_hour, seven_day } windows: utilization + resets_at
        ▼
   widget render (percentage, progress bar, countdown)
```

Both calls are **same-origin** — they ride the session cookies claude.ai already
set, so no token handling and no credentials ever leave the page. `usage.ts` is
DOM-free with an injectable `fetchImpl`, which keeps the whole chain
unit-testable under vitest.

## Widget (`features/usage-widget/widget.ts`)

- Renders inside a **shadow root** — immune to claude.ai's CSS, and its styles
  can't leak out. All widget styling lives in a `STYLES` string.
- URL gating lives in `pages.ts` — a predicate deciding which claude.ai paths
  get the widget.
- Refresh triggers: 5-minute interval, `visibilitychange` (tab refocus), an
  in-widget refresh button (`REFRESH_EVENT`), and the popup's
  `REFRESH_USAGE_ACTION` message.

## Messages (`shared/messages.ts`)

Content script and popup share action constants — refresh requests and the
enabled flag never use string literals. The toggle is `storage.sync['enabled']`
(default on); the content script mounts/unmounts the widget on
`storage.onChanged`, so one toggle controls every window.

## Builds

One TypeScript source, webpack dual build: `dist/v3` (MV3) and `dist/v2` (MV2
for legacy Firefox). `make package` emits `claude-usage-v{2,3}.{zip,xpi,crx}`;
`make lint` runs `web-ext lint` on both.

## Permissions surface

- Host permissions: `claude.ai` / `*.claude.ai` only.
- APIs used: `storage`, `tabs`/`scripting` for message routing.
- **No external requests** — the only network traffic is the same-origin usage
  API on the claude.ai tab you're already viewing.
