import {nanoid} from 'nanoid';
import {codeExists, insertLink, type LinkRecord} from './db.js';

const CODE_LENGTH = 5;
const MAX_ATTEMPTS = 5;
const RESERVED_CODES = new Set([
  'api',
  'favicon.ico',
  'favicon.svg',
  'logo-ringkas-lockup.png',
  'robots.txt',
  'sitemap.xml',
]);

export class ShortenError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidShortCode(code: string): boolean {
  return /^[a-zA-Z0-9_-]{3,32}$/.test(code) && !RESERVED_CODES.has(code.toLowerCase());
}

export function isValidCustomCode(code: string): boolean {
  return isValidShortCode(code);
}

function isUniqueViolation(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && 'code' in err && err.code === '23505');
}

export async function createShortLink(
  originalUrl: string,
  customCode?: string,
): Promise<LinkRecord> {
  if (customCode) {
    if (!isValidCustomCode(customCode)) {
      throw new ShortenError(
        'Alias harus berisi 3-32 karakter berupa huruf, angka, tanda hubung (-), atau garis bawah (_), dan bukan kata sistem.',
        400,
      );
    }
    if (await codeExists(customCode)) {
      throw new ShortenError(
        'Alias tersebut sudah dipakai tautan lain. Coba tulis variasi nama yang berbeda.',
        409,
      );
    }
    try {
      return await insertLink(customCode, originalUrl);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ShortenError(
          'Alias tersebut sudah dipakai tautan lain. Coba tulis variasi nama yang berbeda.',
          409,
        );
      }
      throw err;
    }
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const code = nanoid(CODE_LENGTH);
    if (RESERVED_CODES.has(code.toLowerCase())) continue;
    try {
      return await insertLink(code, originalUrl);
    } catch (err) {
      if (isUniqueViolation(err)) continue;
      throw err;
    }
  }
  throw new ShortenError('Gagal membuat kode unik, coba lagi.', 500);
}
