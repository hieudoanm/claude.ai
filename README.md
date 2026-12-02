# claude.ai tools

[![CI](https://github.com/hieudoanm/claude.ai/actions/workflows/ci.yaml/badge.svg)](https://github.com/hieudoanm/claude.ai/actions/workflows/ci.yaml)

Browser extension for [claude.ai](https://claude.ai) that shows your Claude
plan usage (5-hour session and weekly windows) in a floating widget.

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

Load `packages/extensions/browsers/dist/v3` via `chrome://extensions` →
Load unpacked, then open claude.ai — the usage widget appears top-right.

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Per-package conventions live in each package's `AGENTS.md`.
