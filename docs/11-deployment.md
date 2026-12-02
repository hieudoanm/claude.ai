# 11 — Deployment

- **Extension:** `pnpm --filter @claudeai/browser package` →
  `download/claude-usage-v{2,3}.{zip,xpi,crx}` (artifact names are a
  contract shared by the Makefile, `scripts/install*.sh`, and the landing
  downloads page).
- **Landing:** `packages/landing` static export → GitHub Pages via CI.
- **Install:** `scripts/install.sh` fetches prebuilt release artifacts;
  `install-local.sh` builds from the checkout.
