export const GET_USAGE_ACTION = 'CLAUDE_USAGE_GET';
export const REFRESH_USAGE_ACTION = 'CLAUDE_USAGE_REFRESH';
export const ENABLED_KEY = 'enabled';

export interface UsageWindow {
  id: string;
  label: string;
  short: string;
  percent: number;
  resetsAt: string | null;
}

export interface UsageData {
  windows: UsageWindow[];
  fetchedAt: number;
}

export interface UsageResponse {
  enabled: boolean;
  data: UsageData | null;
  error: boolean;
  detail?: string;
  notice?: string;
}
