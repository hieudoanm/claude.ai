# claude.ai tools

Browser extension for Claude plan usage tracking.

## Repository layout

```text
claude.ai/
└── packages/
    └── extensions/
        └── browsers/  # Browser extension (MV2 + MV3) — usage widget on claude.ai
```

## Getting started

```bash
pnpm install
pnpm --filter @claudeai/browser build    # extension → dist/v2 + dist/v3
pnpm --filter @claudeai/browser package  # also produces download/*.zip + *.xpi + *.crx
```

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Per-package conventions live in each package's `AGENTS.md`.
