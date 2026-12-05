# AGENTS.md — companion.claude.ai

Browser extension for Claude plan usage tracking.

## Structure

```text
companion.claude.ai/
├── packages/
│   ├── extensions/
│   │   └── browsers/  # Browser extension (MV2 + MV3) — usage widget on claude.ai
│   └── landing/       # Next.js static-export site → GitHub Pages
├── assets/            # branding SVGs + generated PNGs + demo media
├── scripts/           # install.sh / install-local.sh for the extension
└── .github/workflows/ # CI: extension quality/build, release, landing deploy
```

## Commands

```bash
pnpm install
pnpm --filter @claudeai/browser build    # extension → dist/v2 + dist/v3
pnpm --filter @claudeai/browser package  # also produces download/*.zip + *.xpi + *.crx
```

## Conventions

- pnpm 12 + Node 26, Turborepo; Husky + commitlint (Conventional Commits).
- Extension host permissions stay scoped to `claude.ai` / `*.claude.ai`.
- Release asset names `claude-usage-v{2,3}.{zip,xpi,crx}` are a contract shared
  by the extension Makefile, `scripts/install*.sh`, and the landing downloads
  page.
- Per-package conventions live in each package's `AGENTS.md`.

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
