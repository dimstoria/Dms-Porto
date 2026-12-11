import {describe, expect, it} from 'vitest';
import {isValidCustomCode, isValidHttpUrl} from './shorten.js';

describe('isValidHttpUrl', () => {
  it('accepts http and https URLs', () => {
    expect(isValidHttpUrl('https://example.com')).toBe(true);
    expect(isValidHttpUrl('http://example.com/path?query=1')).toBe(true);
  });

  it('rejects non-http(s) protocols and malformed input', () => {
    expect(isValidHttpUrl('ftp://example.com')).toBe(false);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isValidHttpUrl('not a url')).toBe(false);
    expect(isValidHttpUrl('')).toBe(false);
  });
});

describe('isValidCustomCode', () => {
  it('accepts alphanumeric codes with dashes/underscores, 3-32 chars', () => {
    expect(isValidCustomCode('my-link')).toBe(true);
    expect(isValidCustomCode('my_link_123')).toBe(true);
  });

  it('rejects codes that are too short, too long, contain invalid characters, or are reserved', () => {
    expect(isValidCustomCode('ab')).toBe(false);
    expect(isValidCustomCode('a'.repeat(33))).toBe(false);
    expect(isValidCustomCode('has space')).toBe(false);
    expect(isValidCustomCode('has.dot')).toBe(false);
    expect(isValidCustomCode('api')).toBe(false);
  });
});
