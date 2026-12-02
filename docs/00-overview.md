# 00 — Overview

Product vision and scope for `claude.ai` tools.

- **What it is:** a browser extension injecting a usage widget into
  claude.ai — a pill plus expandable panel showing rate-limit windows
  (5-hour session, weekly buckets) fetched from Claude's usage API — and a
  companion landing site.
- **Why it exists:** Claude's plan limits aren't visible while chatting;
  the widget surfaces them without leaving the page.
- **Surfaces:** `packages/extensions/browsers` (webpack dual build →
  `dist/v2` MV2 + `dist/v3` MV3) and `packages/landing` (Next.js static
  export → GitHub Pages).
- **Scope boundary:** read-only usage display; host permissions stay
  scoped to `claude.ai` / `*.claude.ai`; no message sending, no scraping
  of chat content.
