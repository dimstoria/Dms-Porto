export const PUBLIC_DOMAIN = 'rks.biz.id';

const RESERVED_CODES = new Set(['api', 'favicon.ico', 'robots.txt', 'sitemap.xml']);
const CODE_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

export function formatDisplayShortUrl(code: string): string {
  return `${PUBLIC_DOMAIN}/${code}`;
}

export function formatFullShortUrl(code: string): string {
  return `https://${PUBLIC_DOMAIN}/${code}`;
}

export function isValidClientUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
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
