## Claude Usage Widget — latest build

A free, open-source browser extension that shows your Claude plan usage —
the 5-hour session window and the weekly allowance — in a floating widget
on claude.ai, fetched live from the same-origin usage API. No account, no
telemetry, no data leaving your browser.

### Downloads

| Browser                | Assets                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chromium (MV3)         | [claude-usage-v3.crx](https://github.com/hieudoanm/companion.claude.ai/releases/latest/download/claude-usage-v3.crx) · [claude-usage-v3.zip](https://github.com/hieudoanm/companion.claude.ai/releases/latest/download/claude-usage-v3.zip) · [claude-usage-v3.xpi](https://github.com/hieudoanm/companion.claude.ai/releases/latest/download/claude-usage-v3.xpi) |
| Firefox / legacy (MV2) | [claude-usage-v2.xpi](https://github.com/hieudoanm/companion.claude.ai/releases/latest/download/claude-usage-v2.xpi) · [claude-usage-v2.zip](https://github.com/hieudoanm/companion.claude.ai/releases/latest/download/claude-usage-v2.zip)                                                                                                                        |

Or install from the command line:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.claude.ai/master/scripts/install.sh | bash
# flags: --chrome (default) | --firefox | --legacy | --all
```

### Install

- **Chrome/Edge/Brave** — drag `claude-usage-v3.crx` onto `chrome://extensions`,
  or unzip `claude-usage-v3.zip` and _Load unpacked_.
- **Firefox** — open `about:debugging` → _This Firefox_ → _Load Temporary
  Add-on_ → pick `claude-usage-v2.xpi`.

### Links

- [Landing site & docs](https://hieudoanm.github.io/companion.claude.ai/)
- [Source](https://github.com/hieudoanm/companion.claude.ai/tree/master/packages/extensions/browsers)
- [Contributing](https://github.com/hieudoanm/companion.claude.ai/blob/master/CONTRIBUTING.md)
