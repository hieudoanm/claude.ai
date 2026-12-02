# 03 — User Stories

- **As a Claude subscriber**, I want to see my 5-hour and weekly usage
  without opening settings so I can pace my sessions.
  *Acceptance:* widget shows `Claude · NN%`; panel lists windows + resets.
- **As a multi-org user**, I want the widget to pick the org that actually
  has chat usage so I don't see empty stats.
  *Acceptance:* org with `capabilities: ["chat"]` is queried first.
- **As a free user**, I want a clear explanation instead of an error when
  stats aren't reported.
  *Acceptance:* pill shows `n/a`; panel shows the availability notice.
- **As a maintainer**, I want parse errors to include payload shape so API
  drift is diagnosable from a screenshot.
