import { afterEach, describe, expect, it, vi } from 'vitest';

import type { UsageData } from '../../shared/messages';
import { mountUsageWidget, REFRESH_EVENT, WIDGET_HOST_ID } from './widget';

const usage: UsageData = {
  windows: [
    {
      id: 'five_hour',
      label: '5-hour session',
      short: '5h',
      percent: 32,
      resetsAt: null,
    },
    {
      id: 'seven_day',
      label: 'Weekly',
      short: '7d',
      percent: 61,
      resetsAt: '2999-01-01T00:00:00Z',
    },
  ],
  fetchedAt: Date.now(),
};

const pillOf = (host: HTMLElement): HTMLButtonElement =>
  host.shadowRoot!.querySelector('button.pill') as HTMLButtonElement;

const panelOf = (host: HTMLElement): HTMLElement =>
  host.shadowRoot!.querySelector('.panel') as HTMLElement;

afterEach(() => {
  document.getElementById(WIDGET_HOST_ID)?.remove();
});

describe('mountUsageWidget', () => {
  it('renders a loading pill before data arrives', () => {
    mountUsageWidget(document);
    const host = document.getElementById(WIDGET_HOST_ID)!;
    expect(pillOf(host).textContent).toContain('Claude');
    expect(panelOf(host).hidden).toBe(true);
  });

  it('summarises the first two windows in the pill', () => {
    const widget = mountUsageWidget(document);
    widget.setUsage(usage);
    const host = document.getElementById(WIDGET_HOST_ID)!;
    expect(pillOf(host).textContent).toContain('5h 32%');
    expect(pillOf(host).textContent).toContain('7d 61%');
  });

  it('expands a panel with per-window rows on pill click', () => {
    const widget = mountUsageWidget(document);
    widget.setUsage(usage);
    const host = document.getElementById(WIDGET_HOST_ID)!;
    pillOf(host).click();

    const panel = panelOf(host);
    expect(panel.hidden).toBe(false);
    expect(panel.textContent).toContain('5-hour session');
    expect(panel.textContent).toContain('Weekly');
    expect(panel.textContent).toContain('32%');
    expect(panel.textContent).toContain('61%');
    expect(panel.textContent).toContain('resets in');
  });

  it('collapses the panel on a second pill click', () => {
    const widget = mountUsageWidget(document);
    widget.setUsage(usage);
    const host = document.getElementById(WIDGET_HOST_ID)!;
    pillOf(host).click();
    pillOf(host).click();
    expect(panelOf(host).hidden).toBe(true);
  });

  it('shows an error state', () => {
    const widget = mountUsageWidget(document);
    widget.setUsage(null, true);
    const host = document.getElementById(WIDGET_HOST_ID)!;
    expect(pillOf(host).textContent).toContain('usage ?');
    expect(pillOf(host).classList.contains('error')).toBe(true);
  });

  it('dispatches a refresh event from the panel button', () => {
    const widget = mountUsageWidget(document);
    widget.setUsage(usage);
    const host = document.getElementById(WIDGET_HOST_ID)!;
    pillOf(host).click();

    const listener = vi.fn();
    document.addEventListener(REFRESH_EVENT, listener);
    const refreshBtn = panelOf(host).querySelector('.foot button')!;
    refreshBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(listener).toHaveBeenCalledTimes(1);
    document.removeEventListener(REFRESH_EVENT, listener);
  });

  it('removes the host element on destroy', () => {
    const widget = mountUsageWidget(document);
    widget.destroy();
    expect(document.getElementById(WIDGET_HOST_ID)).toBeNull();
  });
});
