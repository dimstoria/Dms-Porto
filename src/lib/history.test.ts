import {describe, expect, it} from 'vitest';
import {
  HISTORY_STORAGE_KEY,
  MAX_HISTORY_ITEMS,
  loadHistory,
  removeHistoryItem,
  saveHistory,
  updateHistoryClicks,
  upsertHistoryItem,
  type HistoryItem,
} from './history.js';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('local history helpers', () => {
  it('saves and loads valid history items using ringkas_history_v1', () => {
    const storage = createMemoryStorage();
    const item: HistoryItem = {
      code: 'menu-kopi',
      originalUrl: 'https://example.com/menu',
      createdAt: '2026-12-11T10:00:00.000Z',
      clicks: 4,
      shortUrl: 'https://ringkas.example/menu-kopi',
    };

    saveHistory([item], storage);
    expect(storage.getItem(HISTORY_STORAGE_KEY)).toBeTruthy();
    expect(loadHistory(storage)).toEqual([item]);
  });

  it('ignores malformed JSON or invalid items in storage', () => {
    const storage = createMemoryStorage();
    storage.setItem(HISTORY_STORAGE_KEY, '{broken json');
    expect(loadHistory(storage)).toEqual([]);

    storage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify([{bad: true}, {code: 'ok123', originalUrl: 'https://a.id', createdAt: 'now'}]),
    );
    expect(loadHistory(storage)).toHaveLength(1);
    expect(loadHistory(storage)[0].code).toBe('ok123');
  });

  it('keeps API shortUrl values and ignores malformed ones', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify([
        {
          code: 'ok123',
          originalUrl: 'https://a.id',
          createdAt: 'now',
          shortUrl: 'https://ringkas.example/ok123',
        },
        {
          code: 'bad1',
          originalUrl: 'https://b.id',
          createdAt: 'now',
          shortUrl: 42,
        },
      ]),
    );

    const items = loadHistory(storage);
    expect(items).toHaveLength(1);
    expect(items[0].shortUrl).toBe('https://ringkas.example/ok123');
  });

  it('deduplicates by code and caps history at 15 items', () => {
    let items: HistoryItem[] = [];
    for (let i = 0; i < 20; i++) {
      items = upsertHistoryItem(items, {
        code: `code-${i}`,
        originalUrl: `https://example.com/${i}`,
        createdAt: '2026-12-11T10:00:00.000Z',
      });
    }
    expect(items).toHaveLength(MAX_HISTORY_ITEMS);
    expect(items[0].code).toBe('code-19');

    items = upsertHistoryItem(items, {
      code: 'code-10',
      originalUrl: 'https://example.com/updated',
      createdAt: '2026-12-11T11:00:00.000Z',
    });
    expect(items).toHaveLength(MAX_HISTORY_ITEMS);
    expect(items[0].code).toBe('code-10');
    expect(items.filter((i) => i.code === 'code-10')).toHaveLength(1);
  });

  it('removes an item and updates click counts', () => {
    const base: HistoryItem[] = [
      {code: 'aaa', originalUrl: 'https://a.com', createdAt: '2026-12-11T10:00:00.000Z', clicks: 1},
      {code: 'bbb', originalUrl: 'https://b.com', createdAt: '2026-12-11T10:00:00.000Z', clicks: 2},
    ];
    const updated = updateHistoryClicks(base, 'bbb', 12);
    expect(updated.find((i) => i.code === 'bbb')?.clicks).toBe(12);

    const afterRemove = removeHistoryItem(updated, 'aaa');
    expect(afterRemove.map((i) => i.code)).toEqual(['bbb']);
  });
});
