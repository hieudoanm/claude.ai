import { describe, expect, it, vi } from 'vitest';

import { fetchUsage, parseUsage, parseUtilization } from './usage';
import type { FetchLike } from './usage';

const jsonResponse = (body: unknown, ok = true) =>
  Promise.resolve({ ok, json: () => Promise.resolve(body) });

describe('parseUtilization', () => {
  it('passes through 0-100 percentages', () => {
    expect(parseUtilization(42)).toBe(42);
    expect(parseUtilization(12.5)).toBe(12.5);
    expect(parseUtilization(0)).toBe(0);
    expect(parseUtilization(100)).toBe(100);
  });

  it('converts 0-1 fractions to percentages', () => {
    expect(parseUtilization(0.42)).toBe(42);
    expect(parseUtilization(1)).toBe(100);
  });

  it('rejects invalid values', () => {
    expect(parseUtilization(-1)).toBeNull();
    expect(parseUtilization(NaN)).toBeNull();
    expect(parseUtilization(Infinity)).toBeNull();
    expect(parseUtilization('42')).toBeNull();
    expect(parseUtilization(null)).toBeNull();
  });
});

describe('parseUsage', () => {
  it('extracts known windows with labels and reset times', () => {
    const windows = parseUsage({
      five_hour: { utilization: 32, resets_at: '2026-12-02T15:00:00Z' },
      seven_day: { utilization: 0.61, resets_at: '2026-12-08T00:00:00Z' },
    });

    expect(windows).toHaveLength(2);
    expect(windows[0]).toMatchObject({
      id: 'five_hour',
      label: '5-hour session',
      short: '5h',
      percent: 32,
      resetsAt: '2026-12-02T15:00:00Z',
    });
    expect(windows[1]).toMatchObject({ id: 'seven_day', percent: 61 });
  });

  it('skips windows without a numeric utilization', () => {
    const windows = parseUsage({
      five_hour: { utilization: 'high' },
      seven_day: { utilization: 10 },
    });
    expect(windows).toHaveLength(1);
    expect(windows[0].id).toBe('seven_day');
  });

  it('returns empty for non-object payloads', () => {
    expect(parseUsage(null)).toEqual([]);
    expect(parseUsage([])).toEqual([]);
    expect(parseUsage('nope')).toEqual([]);
  });
});

describe('fetchUsage', () => {
  it('resolves the org id then fetches its usage', async () => {
    const calls: string[] = [];
    const fetchImpl: FetchLike = (input) => {
      calls.push(input);
      if (input === '/api/organizations') {
        return jsonResponse([{ uuid: 'org-123' }]);
      }
      return jsonResponse({ five_hour: { utilization: 20 } });
    };

    const data = await fetchUsage(fetchImpl);

    expect(calls).toEqual([
      '/api/organizations',
      '/api/organizations/org-123/usage',
    ]);
    expect(data?.windows[0]).toMatchObject({ id: 'five_hour', percent: 20 });
    expect(data?.fetchedAt).toBeTypeOf('number');
  });

  it('accepts an organizations payload wrapped in data', async () => {
    const fetchImpl: FetchLike = (input) =>
      input === '/api/organizations'
        ? jsonResponse({ data: [{ id: 'org-9' }] })
        : jsonResponse({ seven_day: { utilization: 5 } });

    const data = await fetchUsage(fetchImpl);
    expect(data?.windows[0].id).toBe('seven_day');
  });

  it('returns null when organizations request fails', async () => {
    const fetchImpl: FetchLike = () => jsonResponse({}, false);
    expect(await fetchUsage(fetchImpl)).toBeNull();
  });

  it('returns null when no organization is found', async () => {
    const fetchImpl: FetchLike = () => jsonResponse([]);
    expect(await fetchUsage(fetchImpl)).toBeNull();
  });

  it('returns null when the usage payload has no windows', async () => {
    const fetchImpl: FetchLike = (input) =>
      input === '/api/organizations'
        ? jsonResponse([{ uuid: 'o' }])
        : jsonResponse({ unexpected: true });
    expect(await fetchUsage(fetchImpl)).toBeNull();
  });

  it('propagates fetch errors to the caller', async () => {
    const fetchImpl: FetchLike = vi
      .fn()
      .mockRejectedValue(new Error('offline'));
    await expect(fetchUsage(fetchImpl)).rejects.toThrow('offline');
  });
});
