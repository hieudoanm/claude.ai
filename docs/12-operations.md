# 12 — Operations

See [`operations.md`](operations.md) for the runbook.

- **API drift is the main risk:** Claude's usage schema changes
  unpredictably (window keys are already codenames). Parse errors carry
  shape diagnostics — use them to update `usage.ts` mappings.
- **Org resolution:** prefer `chat`-capable orgs; API-console orgs return
  all-null windows silently. The `lastActiveOrg` cookie is the fallback.
- **Free accounts** legitimately return null windows — the notice path is
  expected behaviour, not a bug.
- **Release naming:** `claude-usage-v{2,3}` artifact names must stay in
  sync across Makefile, install scripts, and landing downloads page.
- **Rollback:** extension users load a previous dist/ or release artifact;
  no server-side state.
