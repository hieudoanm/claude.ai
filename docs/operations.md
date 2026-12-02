# Operations — claude.ai tools

## Build & package

```bash
pnpm install
pnpm --filter @claudeai/browser build     # dist/v2 + dist/v3
pnpm --filter @claudeai/browser package   # + download/*.zip|*.xpi|*.crx
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

## Release artifact contract

`claude-usage-v{2,3}.{zip,xpi,crx}` — referenced by the Makefile,
`scripts/install*.sh`, and `packages/landing` downloads page. Rename all
three together or installs break.

## Debugging

- Widget issues: check the content-script console — logs are prefixed
  `[CLAUDE]`; parse errors include payload shape.
- "n/a" on paid plans: verify the resolved org has `chat` capability;
  check `orgs tried` count in diagnostics.
- API changes: update window-key mappings and field aliases in
  `src/lib/usage.ts`; tests use fixture payloads — add the new shape there.

## Security

- Host permissions limited to `claude.ai`/`*.claude.ai`.
- Uses the user's existing session — no credentials stored or transmitted
  anywhere but Claude's own endpoints.
