# AGENTS.md — assets

Rules for working in `assets/`.

## Sources of truth

- `branding/svg/*.svg` are the canonical logo/OG sources. `branding/png/`
  is generated output — never edit PNGs directly.
- `demo/svg/demo.svg` is the animated terminal demo (SMIL `<animate>`);
  `demo/svg/terminal.svg` is its static final frame. `demo/png/` is
  generated.

## After editing an SVG

1. Run `assets/svg-to-png.sh` (requires `rsvg-convert`) to regenerate the
   sibling `png/` outputs.
2. If the SVG feeds the landing page (`branding/*`), run
   `assets/sync-assets.sh` to update `packages/landing/public/`.

## Content rules

- Terminal/demo text must match real repo behaviour: `install.sh` fetches
  `claude-usage-v{2,3}.{zip,xpi,crx}` from the `latest` release; the
  extension builds via `pnpm --filter @claudeai/browser build`.
- Keep the demo dark-terminal aesthetic: `#0b0b0b` background, `#141414`
  window, `#ff8a5c` prompt, `#7dd3a8` success, `#e8834a`/`#b06a45` accent
  bars, mono font stack.
- `og.svg` is 1280x640; `logo.svg` is a 420x420 rounded mark (coral
  gradient + spark) that renders as the site favicon/logo.
