import type { UsageData, UsageWindow } from './messages';

export type FetchLike = (
  input: string,
  init?: { credentials?: RequestCredentials }
) => Promise<{ ok: boolean; json(): Promise<unknown> }>;

interface WindowDef {
  key: string;
  label: string;
  short: string;
}

const WINDOW_DEFS: WindowDef[] = [
  { key: 'five_hour', label: '5-hour session', short: '5h' },
  { key: 'seven_day', label: 'Weekly', short: '7d' },
  { key: 'seven_day_opus', label: 'Weekly · Opus', short: 'Opus' },
  { key: 'seven_day_sonnet', label: 'Weekly · Sonnet', short: 'Sonnet' },
];

const ORGANIZATIONS_ENDPOINT = '/api/organizations';

const usageEndpoint = (orgId: string): string =>
  `/api/organizations/${encodeURIComponent(orgId)}/usage`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const orgIdFrom = (payload: unknown): string | null => {
  const list = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.data)
      ? payload.data
      : [];
  const first = list.find(isRecord);
  if (!first) return null;
  const id = first.uuid ?? first.organization_uuid ?? first.id;
  return typeof id === 'string' && id.length > 0 ? id : null;
};

/**
 * The API reports utilization either as a 0-100 percentage or a 0-1 fraction
 * depending on the endpoint version — normalise both to 0-100.
 */
export const parseUtilization = (value: unknown): number | null => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null;
  }
  const percent = value <= 1 ? value * 100 : value;
  return Math.min(100, Math.round(percent * 10) / 10);
};

export const parseUsage = (payload: unknown): UsageWindow[] => {
  if (!isRecord(payload)) return [];
  const windows: UsageWindow[] = [];
  for (const def of WINDOW_DEFS) {
    const node = payload[def.key];
    if (!isRecord(node)) continue;
    const percent = parseUtilization(node.utilization);
    if (percent === null) continue;
    const resetsAt = typeof node.resets_at === 'string' ? node.resets_at : null;
    windows.push({
      id: def.key,
      label: def.label,
      short: def.short,
      percent,
      resetsAt,
    });
  }
  return windows;
};

const defaultFetch: FetchLike = (input, init) =>
  fetch(input, { credentials: 'include', ...init });

/**
 * Same-origin fetch chain: resolve the organization id, then its usage
 * windows. Returns null when the API shape is unexpected or unreachable.
 */
export const fetchUsage = async (
  fetchImpl: FetchLike = defaultFetch
): Promise<UsageData | null> => {
  const orgsResponse = await fetchImpl(ORGANIZATIONS_ENDPOINT);
  if (!orgsResponse.ok) return null;
  const orgId = orgIdFrom(await orgsResponse.json());
  if (!orgId) return null;

  const usageResponse = await fetchImpl(usageEndpoint(orgId));
  if (!usageResponse.ok) return null;
  const windows = parseUsage(await usageResponse.json());
  if (windows.length === 0) return null;
  return { windows, fetchedAt: Date.now() };
};
