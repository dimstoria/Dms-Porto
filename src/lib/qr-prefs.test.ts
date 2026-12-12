import {describe, expect, it} from 'vitest';
import {
  DEFAULT_QR_PREFERENCES,
  getQrPreset,
  loadQrPreferences,
  normalizeQrPreferences,
  QR_PREFS_STORAGE_KEY,
  QR_PRESETS,
  saveQrPreferences,
} from './qr-prefs.js';

describe('normalizeQrPreferences', () => {
  it('passes valid values through unchanged', () => {
    expect(
      normalizeQrPreferences({preset: 'biru', transparent: true, withLogo: true, size: 2048}),
    ).toEqual({preset: 'biru', transparent: true, withLogo: true, size: 2048});
    expect(
      normalizeQrPreferences({preset: 'merah', transparent: false, withLogo: false, size: 1024}),
    ).toEqual({preset: 'merah', transparent: false, withLogo: false, size: 1024});
  });

  it('falls back per-field for unknown preset and unlisted size', () => {
    expect(
      normalizeQrPreferences({preset: 'ungu', transparent: true, withLogo: true, size: 999}),
    ).toEqual({preset: 'klasik', transparent: true, withLogo: true, size: 512});
    expect(normalizeQrPreferences({size: '1024'})).toEqual(DEFAULT_QR_PREFERENCES);
  });

  it('returns defaults for corrupt non-object input', () => {
    expect(normalizeQrPreferences(null)).toEqual(DEFAULT_QR_PREFERENCES);
    expect(normalizeQrPreferences(undefined)).toEqual(DEFAULT_QR_PREFERENCES);
    expect(normalizeQrPreferences('biru')).toEqual(DEFAULT_QR_PREFERENCES);
    expect(normalizeQrPreferences(42)).toEqual(DEFAULT_QR_PREFERENCES);
    expect(normalizeQrPreferences(['biru'])).toEqual(DEFAULT_QR_PREFERENCES);
  });

  it('returns defaults for wrong-typed fields', () => {
    expect(
      normalizeQrPreferences({preset: 7, transparent: 'yes', withLogo: 1, size: 512.5}),
    ).toEqual(DEFAULT_QR_PREFERENCES);
  });
});

describe('QR_PRESETS', () => {
  it('starts with the exact classic preset and stays within four presets', () => {
    expect(QR_PRESETS.length).toBeLessThanOrEqual(4);
    expect(QR_PRESETS[0]).toEqual({
      id: 'klasik',
      name: 'Klasik',
      dark: '#181613',
      light: '#FFFFFF',
    });
    expect(getQrPreset('biru').dark).toBe('#1E3A8A');
    expect(getQrPreset('tidak-ada')).toEqual(QR_PRESETS[0]);
    expect(getQrPreset(undefined)).toEqual(QR_PRESETS[0]);
  });
});

describe('loadQrPreferences / saveQrPreferences', () => {
  function memoryStorage(initial?: string) {
    const store = new Map<string, string>();
    if (initial !== undefined) store.set(QR_PREFS_STORAGE_KEY, initial);
    return {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      store,
    };
  }

  it('round-trips valid preferences through storage', () => {
    const storage = memoryStorage();
    saveQrPreferences({preset: 'hijau', transparent: true, withLogo: false, size: 1024}, storage);
    expect(loadQrPreferences(storage)).toEqual({
      preset: 'hijau',
      transparent: true,
      withLogo: false,
      size: 1024,
    });
  });

  it('normalizes invalid stored values instead of trusting them', () => {
    const storage = memoryStorage(
      JSON.stringify({preset: 'ungu', transparent: true, size: 4096}),
    );
    expect(loadQrPreferences(storage)).toEqual({
      preset: 'klasik',
      transparent: true,
      withLogo: false,
      size: 512,
    });
  });

  it('returns defaults for missing or malformed stored JSON', () => {
    expect(loadQrPreferences(memoryStorage())).toEqual(DEFAULT_QR_PREFERENCES);
    expect(loadQrPreferences(memoryStorage('{broken'))).toEqual(DEFAULT_QR_PREFERENCES);
    expect(loadQrPreferences(undefined)).toEqual(DEFAULT_QR_PREFERENCES);
  });
});
