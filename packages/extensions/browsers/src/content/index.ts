import { createLogger } from '../shared/logger';
import {
  ENABLED_KEY,
  GET_USAGE_ACTION,
  REFRESH_USAGE_ACTION,
} from '../shared/messages';
import type { UsageData, UsageResponse } from '../shared/messages';
import { isClaudeUrl } from '../features/usage-widget/pages';
import { fetchUsageResult } from '../features/usage-widget/usage';
import {
  mountUsageWidget,
  REFRESH_EVENT,
} from '../features/usage-widget/widget';
import type { UsageWidget } from '../features/usage-widget/widget';

const log = createLogger('Content:');

const GUARD = 'data-claude-usage';
const REFRESH_MS = 5 * 60 * 1000;
const STALE_MS = 60 * 1000;

let widget: UsageWidget | null = null;
let latest: UsageData | null = null;
let hasError = false;
let errorDetail: string | null = null;
let noticeMsg: string | null = null;
let enabled = true;
let lastFetchAt = 0;

const response = (): UsageResponse => ({
  enabled,
  data: latest,
  error: hasError,
  detail: errorDetail ?? undefined,
  notice: noticeMsg ?? undefined,
});

const refresh = async (force = false): Promise<void> => {
  if (!enabled || (!force && Date.now() - lastFetchAt < STALE_MS)) {
    return;
  }
  try {
    const { data, error, notice } = await fetchUsageResult();
    lastFetchAt = Date.now();
    if (data) {
      latest = data;
      hasError = false;
      errorDetail = null;
      noticeMsg = null;
    } else if (notice) {
      latest = null;
      hasError = false;
      errorDetail = null;
      noticeMsg = notice;
    } else {
      hasError = true;
      errorDetail = error?.message ?? null;
      noticeMsg = null;
      log.warn('usage fetch failed', error);
    }
  } catch (err) {
    log.warn('usage fetch failed', err);
    hasError = true;
    errorDetail = String(err);
    noticeMsg = null;
  }
  widget?.setUsage(latest, hasError, errorDetail, noticeMsg);
};

const mount = (): void => {
  if (widget || !enabled) return;
  widget = mountUsageWidget(document);
  widget.setUsage(latest, hasError, errorDetail, noticeMsg);
  void refresh(true);
};

const unmount = (): void => {
  widget?.destroy();
  widget = null;
};

const onMessage = (
  message: { action?: string },
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response: UsageResponse | { ok: boolean }) => void
): boolean => {
  if (message?.action === GET_USAGE_ACTION) {
    sendResponse(response());
    return false;
  }
  if (message?.action === REFRESH_USAGE_ACTION) {
    void refresh(true).then(() => sendResponse({ ok: true }));
    return true;
  }
  return false;
};

const onStorageChanged = (
  changes: Record<string, unknown>,
  area: string
): void => {
  if (area !== 'sync' || !(ENABLED_KEY in changes)) return;
  enabled = changes[ENABLED_KEY] !== false;
  if (enabled) {
    mount();
  } else {
    unmount();
  }
};

const onVisibilityChange = (): void => {
  if (document.visibilityState === 'visible') void refresh();
};

const onRefreshEvent = (): void => {
  void refresh(true);
};

export const init = (): void => {
  if (!isClaudeUrl(window.location.href)) return;
  if (document.documentElement.hasAttribute(GUARD)) return;
  document.documentElement.setAttribute(GUARD, '1');

  void chrome.storage.sync.get(ENABLED_KEY).then((stored) => {
    enabled = stored[ENABLED_KEY] !== false;
    mount();
  });

  setInterval(() => void refresh(), REFRESH_MS);
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener(REFRESH_EVENT, onRefreshEvent);
  chrome.storage.onChanged.addListener(onStorageChanged);
  chrome.runtime.onMessage.addListener(onMessage);
};

if (typeof chrome !== 'undefined' && chrome?.runtime?.onMessage) {
  init();
}
