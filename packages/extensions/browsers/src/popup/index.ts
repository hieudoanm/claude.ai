import {
  ENABLED_KEY,
  GET_USAGE_ACTION,
  REFRESH_USAGE_ACTION,
} from '../shared/messages';
import type { UsageResponse, UsageWindow } from '../shared/messages';
import { isClaudeUrl } from '../features/usage-widget/pages';

const enabledToggle = document.getElementById(
  'enabledToggle'
) as HTMLInputElement;
const refreshBtn = document.getElementById('refreshBtn') as HTMLButtonElement;
const summaryEl = document.getElementById('usageSummary') as HTMLDivElement;
const statusEl = document.getElementById('status') as HTMLParagraphElement;

const setStatus = (text: string, isError = false): void => {
  statusEl.textContent = text;
  statusEl.classList.toggle('error', isError);
};

const sendToActiveTab = <T>(message: unknown): Promise<T | null> =>
  new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs[0]?.id;
      const tabUrl = tabs[0]?.url;
      if (tabId === undefined || !tabUrl || !isClaudeUrl(tabUrl)) {
        resolve(null);
        return;
      }
      chrome.tabs.sendMessage(tabId, message, (result) => {
        if (chrome.runtime.lastError) {
          resolve(null);
          return;
        }
        resolve((result as T) ?? null);
      });
    });
  });

const barColor = (percent: number): string =>
  percent >= 90 ? '#b3402f' : percent >= 70 ? '#c97b2d' : '#d97757';

const renderWindow = (doc: Document, w: UsageWindow): HTMLElement => {
  const row = doc.createElement('div');
  row.className = 'usage-row';

  const head = doc.createElement('div');
  head.className = 'usage-head';
  const label = doc.createElement('span');
  label.className = 'usage-label';
  label.textContent = w.label;
  const pct = doc.createElement('span');
  pct.className = 'usage-pct';
  pct.textContent = `${Math.round(w.percent)}%`;
  head.append(label, pct);

  const bar = doc.createElement('div');
  bar.className = 'bar';
  const fill = doc.createElement('span');
  fill.style.width = `${Math.min(100, Math.max(0, w.percent))}%`;
  fill.style.background = barColor(w.percent);
  bar.appendChild(fill);

  row.append(head, bar);
  if (w.resetsAt) {
    const reset = doc.createElement('div');
    reset.className = 'usage-reset';
    reset.textContent = `resets ${new Date(w.resetsAt).toLocaleString()}`;
    row.appendChild(reset);
  }
  return row;
};

const renderUsage = (response: UsageResponse | null): void => {
  summaryEl.replaceChildren();
  if (!response) {
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'Open claude.ai to see your plan usage.';
    summaryEl.appendChild(hint);
    return;
  }
  if (!response.enabled) {
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'Widget is disabled — toggle it on below.';
    summaryEl.appendChild(hint);
    return;
  }
  if (response.notice) {
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = response.notice;
    summaryEl.appendChild(hint);
    return;
  }
  if (response.error || !response.data) {
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = response.detail
      ? `Usage unavailable — ${response.detail}`
      : 'Usage unavailable — make sure you are signed in to claude.ai.';
    summaryEl.appendChild(hint);
    return;
  }
  for (const w of response.data.windows) {
    summaryEl.appendChild(renderWindow(document, w));
  }
};

const loadUsage = async (): Promise<void> => {
  const result = await sendToActiveTab<UsageResponse>({
    action: GET_USAGE_ACTION,
  });
  renderUsage(result);
};

const refreshUsage = async (): Promise<void> => {
  refreshBtn.disabled = true;
  setStatus('Refreshing…');
  await sendToActiveTab({ action: REFRESH_USAGE_ACTION });
  // give the content script a moment to complete the fetch
  await new Promise((resolve) => setTimeout(resolve, 800));
  await loadUsage();
  setStatus('');
  refreshBtn.disabled = false;
};

const init = async (): Promise<void> => {
  const stored = await chrome.storage.sync.get(ENABLED_KEY);
  enabledToggle.checked = stored[ENABLED_KEY] !== false;

  enabledToggle.addEventListener('change', () => {
    void chrome.storage.sync.set({ [ENABLED_KEY]: enabledToggle.checked });
  });

  refreshBtn.addEventListener('click', () => {
    void refreshUsage();
  });

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (!tab?.url || !isClaudeUrl(tab.url)) {
    refreshBtn.disabled = true;
    setStatus('Open claude.ai to use this page action.');
    renderUsage(null);
    return;
  }
  await loadUsage();
};

void init();
