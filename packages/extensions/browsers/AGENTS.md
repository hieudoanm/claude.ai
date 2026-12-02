# AGENTS.md — packages/extensions/browsers

Claude usage browser extension. TypeScript, Manifest V3 (Chromium) + V2
(Firefox) from one source, webpack dual build, vitest.

## Structure

- `src/content/` — content script entry (`index.ts`)
- `src/popup/` — popup entry (`index.ts`)
- `src/features/usage-widget/` — `usage.ts` same-origin API chain,
  `widget.ts` shadow-DOM widget, `pages.ts` URL predicate
- `src/shared/` — `messages.ts` action constants/types, `logger.ts`
- `dist/v2` + `dist/v3` — built extension bundles (webpack)
- `download/` — packaged `claude-usage-v{2,3}.{zip,xpi,crx}` artifacts

## Commands

```bash
pnpm install          # workspace install from repo root
pnpm typecheck        # tsc --noEmit
pnpm lint:check       # eslint (lint mutates with --fix)
pnpm test             # vitest, jsdom
pnpm build            # webpack -> dist/v2 + dist/v3, then `make build`
make lint             # web-ext lint both builds
make zip|xpi|crx      # package artifacts into download/
```

## Conventions

- Content script + manifests are scoped to `claude.ai` / `*.claude.ai` only —
  do not widen host permissions.
- `features/usage-widget/usage.ts` owns the same-origin API chain (`/api/organizations` →
  `/api/organizations/{id}/usage`). Keep it DOM-free and side-effect-free so
  it stays unit-testable; `fetchImpl` is injectable for tests.
- `features/usage-widget/widget.ts` renders inside a shadow root — never rely on page CSS, and
  keep all widget styling in the `STYLES` string.
- Message actions live in `shared/messages.ts` — content script and popup both
  import the constants; never string-literal actions.
- The enabled toggle is `storage.sync['enabled']` (default on); the content
  script mounts/unmounts the widget on `storage.onChanged`.
- The widget refreshes every 5 minutes, on tab visibility change, on the
  in-widget refresh button (`REFRESH_EVENT`), and on popup `REFRESH_USAGE_ACTION`.

## Validation

`pnpm lint:check`, `pnpm typecheck`, and `pnpm test` clean before committing;
`pnpm build` runs prettier --write via prebuild.
