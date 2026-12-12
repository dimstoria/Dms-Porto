export const QR_PREFS_STORAGE_KEY = 'ringkas:qr-prefs:v1';

export type QrPresetId = 'klasik' | 'biru' | 'hijau' | 'merah';
export type QrDownloadSize = 512 | 1024 | 2048;

export interface QrPreset {
  id: QrPresetId;
  name: string;
  dark: string;
  light: string;
}

export const QR_PRESETS: readonly QrPreset[] = [
  {id: 'klasik', name: 'Klasik', dark: '#181613', light: '#FFFFFF'},
  {id: 'biru', name: 'Biru Tua', dark: '#1E3A8A', light: '#FFFFFF'},
  {id: 'hijau', name: 'Hijau Tua', dark: '#14532D', light: '#FFFFFF'},
  {id: 'merah', name: 'Merah Tua', dark: '#7F1D1D', light: '#FFFFFF'},
];

export interface QrPreferences {
  preset: QrPresetId;
  transparent: boolean;
  withLogo: boolean;
  size: QrDownloadSize;
}

export const QR_DOWNLOAD_SIZES: readonly QrDownloadSize[] = [512, 1024, 2048];

export const DEFAULT_QR_PREFERENCES: QrPreferences = {
  preset: 'klasik',
  transparent: false,
  withLogo: false,
  size: 512,
};

const PRESET_IDS = new Set<string>(QR_PRESETS.map((preset) => preset.id));
const DOWNLOAD_SIZES = new Set<number>(QR_DOWNLOAD_SIZES);

export function getQrPreset(id: string | undefined | null): QrPreset {
  return QR_PRESETS.find((preset) => preset.id === id) ?? QR_PRESETS[0];
}

export function normalizeQrPreferences(input: unknown): QrPreferences {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {...DEFAULT_QR_PREFERENCES};
  }

  const candidate = input as Record<string, unknown>;
  const preset = candidate.preset;

  return {
    preset:
      typeof preset === 'string' && PRESET_IDS.has(preset)
        ? (preset as QrPresetId)
        : DEFAULT_QR_PREFERENCES.preset,
    transparent:
      typeof candidate.transparent === 'boolean'
        ? candidate.transparent
        : DEFAULT_QR_PREFERENCES.transparent,
    withLogo:
      typeof candidate.withLogo === 'boolean'
        ? candidate.withLogo
        : DEFAULT_QR_PREFERENCES.withLogo,
    size:
      typeof candidate.size === 'number' && DOWNLOAD_SIZES.has(candidate.size)
        ? (candidate.size as QrDownloadSize)
        : DEFAULT_QR_PREFERENCES.size,
  };
}

type StorageReader = Pick<Storage, 'getItem'>;
type StorageWriter = Pick<Storage, 'setItem'>;

function defaultStorage(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    // Accessing localStorage itself can throw (blocked storage / sandbox).
    return undefined;
  }
}

export function loadQrPreferences(storage: StorageReader | undefined = defaultStorage()): QrPreferences {
  if (!storage) return {...DEFAULT_QR_PREFERENCES};
  try {
    const raw = storage.getItem(QR_PREFS_STORAGE_KEY);
    if (!raw) return {...DEFAULT_QR_PREFERENCES};
    return normalizeQrPreferences(JSON.parse(raw) as unknown);
  } catch {
    return {...DEFAULT_QR_PREFERENCES};
  }
}

export function saveQrPreferences(
  preferences: QrPreferences,
  storage: StorageWriter | undefined = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(QR_PREFS_STORAGE_KEY, JSON.stringify(normalizeQrPreferences(preferences)));
  } catch {
    // Ignore storage quota or private mode restrictions.
  }
}
