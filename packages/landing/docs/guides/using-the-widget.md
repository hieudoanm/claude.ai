---
title: Using the widget
order: 10
---

# Using the widget

## The pill

A compact pill pinned to the **top-right** of every claude.ai page shows your
usage at a glance — enough to know whether you're close to a limit without
opening anything.

## Expanded view

Click the pill to expand the widget. You get, per window:

- **Percentage used** for the 5-hour session window and the weekly window
- A **progress bar** filling as you consume quota
- A **reset countdown** — when each window rolls over

Click again (or the collapse control) to shrink it back to the pill.

## Refreshing

Usage updates happen automatically:

- every **5 minutes** while the tab is open,
- when you **refocus the tab** (visibility change),
- on demand via the **refresh button inside the widget**, or
- **Refresh** in the toolbar popup.

The popup also shows the full usage details — percentages, reset times — in a
roomier layout than the widget.

## Enable / disable

The popup toggle controls the widget: unchecking **Enabled** unmounts it
immediately and removes the pill from claude.ai. The flag lives in
`storage.sync`, so it persists and syncs across your browsers. The content
script listens for `storage.onChanged`, so toggling in one window takes effect
everywhere without a reload.

## Where it appears

The widget mounts on claude.ai pages matched by the content script's URL
predicate — chat, projects, and settings surfaces. It renders inside a **shadow
root**, so claude.ai's own CSS can't restyle or break it, and the widget's
styles can't leak into the page either.
