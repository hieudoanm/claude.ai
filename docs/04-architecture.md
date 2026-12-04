# 04 — Architecture


- **`src/lib/usage.ts`** — API client: org resolution (capabilities →
  `lastActiveOrg` cookie → declaration order), fetch, envelope
  unwrapping, tolerant field mapping, `UsageResult` (`usage` | `notice` |
  `error` with stage diagnostics).
- **`src/lib/widget.ts`** — Shadow-DOM pill + panel rendering.
- **`src/lib/messages.ts`** — message contract between content/popup/
  background (`UsageResponse` incl. `notice`).
- **`src/content.ts`** — injects the widget on claude.ai, owns refresh
  loop and state.
- **`src/popup.ts` + `public/popup.html`** — toolbar popup UI.
- **`src/background.ts`** — MV2/MV3 service worker glue.
- **Build** — webpack emits `dist/v2` (MV2) + `dist/v3` (MV3); Makefile
  packages zip/xpi/crx into `download/`.

---

## Components

| File/dir           | Responsibility                                  |
| ------------------ | ----------------------------------------------- |
| `src/lib/usage.ts` | Usage API client: org resolution, fetch, parse  |
| `src/lib/widget.ts`| Shadow-DOM pill + panel rendering               |
| `src/lib/messages.ts` | Message contract (UsageResponse incl. notice) |
| `src/content.ts`   | Injection, refresh loop, state on claude.ai     |
| `src/popup.ts` + `public/popup.html` | Toolbar popup UI         |
| `src/background.ts`| MV2/MV3 service-worker glue                     |
| `src/utils/log.ts` | `[CLAUDE]`-prefixed logger                      |
| `webpack.config.ts`| Dual build → `dist/v2` + `dist/v3`               |

## Data flow

```
claude.ai page
  → content.ts (refresh timer / message)
  → usage.ts: GET /api/organizations → pick org (chat capability
    → lastActiveOrg cookie → order)
  → GET /api/organizations/{org}/usage
  → unwrap envelope → map windows (aliases tolerated)
  → UsageResult: usage | notice | error(+diagnostics)
  → widget.ts renders pill/panel; popup mirrors
```

## Key decisions

- **Org capability ordering:** `chat`-capable org first because
  API-console orgs return the all-null schema instead of an error.
- **Notice over error:** all-null windows on a recognized schema mean
  "plan doesn't report usage" — surfaced as `notice`, not failure.
- **Diagnostics in errors:** parse failures embed payload shape (keys,
  inner window shape, org capabilities) so API drift is diagnosable
  without code changes.
- **Shadow DOM:** the widget can't be styled/broken by claude.ai CSS.
- **Single webpack source → two manifests:** MV2 and MV3 share all code;
  only manifest/background wiring differs.
