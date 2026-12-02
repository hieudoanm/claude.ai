# 09 — Testing Strategy

- **Unit tests** — `usage.ts` parser/fetch logic is the bulk: fixture
  payloads cover happy path, envelope unwrap, field aliases, multi-org
  fallback, all-null notice, and diagnostic error shapes (32 tests).
- **DOM tests** — jsdom for content/widget interactions where needed.
- **Acceptance:** `pnpm typecheck && pnpm lint && pnpm test && pnpm build`
  at root; extension `make build` produces `dist/v2` + `dist/v3` and
  `make package` the zip/xpi/crx artifacts.
