import {describe, expect, it} from 'vitest';
import {
  formatDisplayShortUrl,
  formatFullShortUrl,
  formatRelativeTimeId,
  validateShortenInput,
} from './links.js';

describe('short URL formatting', () => {
  it('formats display/copy URL without protocol and full URL with https', () => {
    expect(formatDisplayShortUrl('menu-kopisusu')).toBe('rks.biz.id/menu-kopisusu');
    expect(formatFullShortUrl('menu-kopisusu')).toBe('https://rks.biz.id/menu-kopisusu');
  });
});

describe('validateShortenInput', () => {
  it('returns Indonesian inline error when URL is empty', () => {
    expect(validateShortenInput('   ')).toBe(
      'Tempel tautan yang ingin diringkas terlebih dahulu.',
    );
  });

  it('returns error when URL is not http or https', () => {
    expect(validateShortenInput('example.com')).toBe(
      'Masukkan alamat URL lengkap yang diawali https:// atau http://.',
    );
    expect(validateShortenInput('javascript:alert(1)')).toBe(
      'Masukkan alamat URL lengkap yang diawali https:// atau http://.',
    );
  });

  it('returns error when custom alias is invalid or reserved', () => {
    const expected =
      'Alias harus berisi 3-32 karakter berupa huruf, angka, tanda hubung (-), atau garis bawah (_), dan bukan kata sistem.';
    expect(validateShortenInput('https://example.com', 'ab')).toBe(expected);
    expect(validateShortenInput('https://example.com', 'pakai spasi')).toBe(expected);
    expect(validateShortenInput('https://example.com', 'api')).toBe(expected);
  });

  it('returns null for valid URL and optional valid alias', () => {
    expect(validateShortenInput('https://docs.google.com/document/d/123')).toBeNull();
    expect(validateShortenInput('http://example.com', 'jadwal-acara_26')).toBeNull();
  });
});

describe('formatRelativeTimeId', () => {
  it('formats recent timestamps in Indonesian', () => {
    const now = Date.parse('2026-12-11T10:00:00.000Z');
    expect(formatRelativeTimeId('2026-12-11T09:59:30.000Z', now)).toBe('Baru saja');
    expect(formatRelativeTimeId('2026-12-11T09:45:00.000Z', now)).toBe('15 mnt lalu');
    expect(formatRelativeTimeId('2026-12-11T07:00:00.000Z', now)).toBe('3 jam lalu');
    expect(formatRelativeTimeId('2026-12-09T10:00:00.000Z', now)).toBe('2 hari lalu');
  });
});
