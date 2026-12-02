# 04 — Architecture

See [`architecture.md`](architecture.md) for detailed notes.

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
