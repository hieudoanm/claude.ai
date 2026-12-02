import type { UsageData } from '../../shared/messages';

export const WIDGET_HOST_ID = 'claude-usage-widget';
export const REFRESH_EVENT = 'claude-usage:refresh';

export interface UsageWidget {
  setUsage(
    data: UsageData | null,
    error?: boolean,
    detail?: string | null,
    notice?: string | null
  ): void;
  setExpanded(expanded: boolean): void;
  destroy(): void;
}

const STYLES = `
:host { all: initial; }
* { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
.pill {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 6px 12px; border-radius: 999px; cursor: pointer;
  background: #faf9f5; color: #141413; border: 1px solid #e8e6dc;
  font-size: 12px; font-weight: 600; line-height: 1;
  box-shadow: 0 2px 10px rgba(20, 20, 19, 0.12);
  transition: box-shadow .15s ease, border-color .15s ease;
}
.pill:hover { border-color: #d97757; box-shadow: 0 4px 14px rgba(217, 119, 87, 0.25); }
.pill .dot { width: 7px; height: 7px; border-radius: 50%; background: #d97757; flex: none; }
.pill.error .dot { background: #b3402f; }
.pill.loading .dot { background: #b9b8ae; animation: pulse 1.2s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: .35; } }
.panel {
  margin-top: 8px; width: 230px; padding: 12px 14px;
  background: #faf9f5; color: #141413; border: 1px solid #e8e6dc;
  border-radius: 12px; box-shadow: 0 8px 28px rgba(20, 20, 19, 0.16);
}
.panel[hidden] { display: none; }
.row { margin-bottom: 10px; }
.row:last-of-type { margin-bottom: 0; }
.row-head { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px; }
.row-label { color: #73726c; font-weight: 600; }
.row-pct { font-weight: 700; font-variant-numeric: tabular-nums; }
.bar { height: 5px; border-radius: 999px; background: #eceae0; overflow: hidden; }
.bar > span { display: block; height: 100%; border-radius: 999px; }
.row-reset { margin-top: 3px; font-size: 10px; color: #8b8a80; }
.foot {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 10px; padding-top: 8px; border-top: 1px solid #eceae0;
  font-size: 10px; color: #8b8a80;
}
.foot button {
  border: none; background: none; cursor: pointer; color: #d97757;
  font-size: 10px; font-weight: 700; padding: 2px 4px; border-radius: 4px;
}
.foot button:hover { background: #f0e9e2; }
`;

const barColor = (percent: number): string =>
  percent >= 90 ? '#b3402f' : percent >= 70 ? '#c97b2d' : '#d97757';

const formatDistance = (iso: string, now: number): string | null => {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return null;
  const diff = then - now;
  if (diff <= 0) return 'resetting soon';
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) return `resets in ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `resets in ${hours}h ${minutes % 60}m`;
  return `resets in ${Math.floor(hours / 24)}d`;
};

const el = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] => {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const pillSummary = (data: UsageData | null): string => {
  if (!data) return '';
  return data.windows
    .slice(0, 2)
    .map((w) => `${w.short} ${Math.round(w.percent)}%`)
    .join(' · ');
};

/**
 * Floating usage widget mounted in a shadow root so page styles cannot leak
 * in. The pill summarises the first two windows; clicking expands a panel
 * with per-window bars, reset times, and a manual refresh button.
 */
export const mountUsageWidget = (doc: Document = document): UsageWidget => {
  const host = doc.createElement('div');
  host.id = WIDGET_HOST_ID;
  host.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;';
  const shadow = host.attachShadow({ mode: 'open' });

  const style = doc.createElement('style');
  style.textContent = STYLES;
  shadow.appendChild(style);

  const pill = el(doc, 'button', 'pill loading');
  pill.type = 'button';
  pill.setAttribute('aria-label', 'Claude usage — click for details');
  const dot = el(doc, 'span', 'dot');
  const pillText = el(doc, 'span', 'pill-text', 'Claude …');
  pill.append(dot, pillText);

  const panel = el(doc, 'div', 'panel');
  panel.hidden = true;

  shadow.append(pill, panel);
  doc.documentElement.appendChild(host);

  let data: UsageData | null = null;
  let error = false;
  let detail: string | null = null;
  let notice: string | null = null;
  let expanded = false;

  const renderPill = (): void => {
    pill.classList.toggle('loading', !data && !error && !notice);
    pill.classList.toggle('error', error);
    pillText.textContent = error
      ? 'Claude usage ?'
      : data
        ? `Claude · ${pillSummary(data)}`
        : notice
          ? 'Claude · n/a'
          : 'Claude …';
  };

  const renderPanel = (): void => {
    panel.replaceChildren();
    if (!data) {
      panel.appendChild(
        el(
          doc,
          'p',
          undefined,
          error
            ? 'Usage unavailable — make sure you are signed in to claude.ai.'
            : (notice ?? 'Loading usage…')
        )
      );
      if (error && detail) {
        panel.appendChild(el(doc, 'p', 'row-reset', detail));
      }
    } else {
      for (const w of data.windows) {
        const row = el(doc, 'div', 'row');
        const head = el(doc, 'div', 'row-head');
        head.append(
          el(doc, 'span', 'row-label', w.label),
          el(doc, 'span', 'row-pct', `${Math.round(w.percent)}%`)
        );
        const bar = el(doc, 'div', 'bar');
        const fill = el(doc, 'span');
        fill.style.width = `${Math.min(100, Math.max(0, w.percent))}%`;
        fill.style.background = barColor(w.percent);
        bar.appendChild(fill);
        row.append(head, bar);
        if (w.resetsAt) {
          const reset = formatDistance(w.resetsAt, data.fetchedAt);
          if (reset) row.appendChild(el(doc, 'div', 'row-reset', reset));
        }
        panel.appendChild(row);
      }
    }
    const foot = el(doc, 'div', 'foot');
    const updated = data
      ? `updated ${new Date(data.fetchedAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })}`
      : '';
    foot.appendChild(el(doc, 'span', undefined, updated));
    const refresh = el(doc, 'button', undefined, 'refresh');
    refresh.type = 'button';
    refresh.addEventListener('click', () => {
      host.dispatchEvent(
        new CustomEvent(REFRESH_EVENT, { bubbles: true, composed: true })
      );
    });
    foot.appendChild(refresh);
    panel.appendChild(foot);
    panel.hidden = !expanded;
  };

  const render = (): void => {
    renderPill();
    renderPanel();
  };

  pill.addEventListener('click', () => {
    expanded = !expanded;
    renderPanel();
  });

  render();

  return {
    setUsage(
      next,
      hasError = false,
      nextDetail: string | null = null,
      nextNotice: string | null = null
    ) {
      data = next;
      error = hasError;
      detail = nextDetail;
      notice = nextNotice;
      render();
    },
    setExpanded(next) {
      expanded = next;
      renderPanel();
    },
    destroy() {
      host.remove();
    },
  };
};
