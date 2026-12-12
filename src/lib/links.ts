export const PUBLIC_DOMAIN = 'rks.biz.id';
export const DEFAULT_PUBLIC_ORIGIN = `https://${PUBLIC_DOMAIN}`;

const RESERVED_CODES = new Set([
  'api',
  'favicon.ico',
  'favicon.svg',
  'logo-ringkas-lockup.png',
  'robots.txt',
  'sitemap.xml',
]);
const CODE_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getCurrentOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return DEFAULT_PUBLIC_ORIGIN;
}

export function resolveShortUrl(
  code: string,
  shortUrl?: string | null,
  origin: string = getCurrentOrigin(),
): string {
  const candidate = shortUrl?.trim();
  if (candidate && isHttpUrl(candidate)) {
    return candidate.replace(/\/+$/, '');
  }
  return `${origin.replace(/\/+$/, '')}/${code}`;
}

export function formatDisplayShortUrl(shortUrl: string): string {
  return shortUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

export function formatFullShortUrl(shortUrl: string): string {
  return /^https?:\/\//i.test(shortUrl) ? shortUrl : `https://${shortUrl}`;
}

type ClipboardWriter = Pick<Clipboard, 'writeText'>;

/** Copies exactly the displayed short URL (no https:// prefix) and returns the copied text. */
export async function copyDisplayShortUrl(
  shortUrl: string,
  clipboard: ClipboardWriter,
): Promise<string> {
  const text = formatDisplayShortUrl(shortUrl);
  await clipboard.writeText(text);
  return text;
}

/** Copies the full https:// short URL (for QR/open parity) and returns the copied text. */
export async function copyFullShortUrl(
  shortUrl: string,
  clipboard: ClipboardWriter,
): Promise<string> {
  const text = formatFullShortUrl(shortUrl);
  await clipboard.writeText(text);
  return text;
}

export function isValidClientUrl(value: string): boolean {
  return isHttpUrl(value);
}

export function isValidClientAlias(code: string): boolean {
  return CODE_PATTERN.test(code) && !RESERVED_CODES.has(code.toLowerCase());
}

export function validateShortenInput(urlRaw: string, customCodeRaw = ''): string | null {
  const url = urlRaw.trim();
  if (!url) {
    return 'Tempel tautan yang ingin diringkas terlebih dahulu.';
  }
  if (!isValidClientUrl(url)) {
    return 'Masukkan alamat URL lengkap yang diawali https:// atau http://.';
  }
  const alias = customCodeRaw.trim();
  if (alias && !isValidClientAlias(alias)) {
    return 'Alias harus berisi 3-32 karakter berupa huruf, angka, tanda hubung (-), atau garis bawah (_), dan bukan kata sistem.';
  }
  return null;
}

export function formatRelativeTimeId(isoDate: string, nowMs = Date.now()): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(ts));
}
