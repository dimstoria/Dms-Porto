export const HISTORY_STORAGE_KEY = 'ringkas_history_v1';
export const MAX_HISTORY_ITEMS = 15;

export interface HistoryItem {
  code: string;
  originalUrl: string;
  createdAt: string;
  clicks?: number;
}

function isValidHistoryItem(value: unknown): value is HistoryItem {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.code === 'string' &&
    candidate.code.length > 0 &&
    typeof candidate.originalUrl === 'string' &&
    candidate.originalUrl.length > 0 &&
    typeof candidate.createdAt === 'string' &&
    (candidate.clicks === undefined || typeof candidate.clicks === 'number')
  );
}

export function loadHistory(
  storage: Pick<Storage, 'getItem'> | undefined = typeof window !== 'undefined'
    ? window.localStorage
    : undefined,
): HistoryItem[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidHistoryItem).slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export function saveHistory(
  items: HistoryItem[],
  storage: Pick<Storage, 'setItem'> | undefined = typeof window !== 'undefined'
    ? window.localStorage
    : undefined,
): void {
  if (!storage) return;
  try {
    storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore storage quota or private mode restrictions.
  }
}

export function upsertHistoryItem(items: HistoryItem[], next: HistoryItem): HistoryItem[] {
  const filtered = items.filter((item) => item.code !== next.code);
  return [next, ...filtered].slice(0, MAX_HISTORY_ITEMS);
}

export function removeHistoryItem(items: HistoryItem[], code: string): HistoryItem[] {
  return items.filter((item) => item.code !== code);
}

export function updateHistoryClicks(
  items: HistoryItem[],
  code: string,
  clicks: number,
): HistoryItem[] {
  return items.map((item) => (item.code === code ? {...item, clicks} : item));
}
