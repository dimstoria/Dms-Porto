import {beforeEach, describe, expect, it} from 'vitest';
import {
  isAllowedRedirectMethod,
  isBotOrPrefetchRequest,
  resetClickDedupe,
  shouldCountClick,
} from './redirect-helper.js';

describe('redirect helper', () => {
  beforeEach(() => {
    resetClickDedupe();
  });

  it('allows only GET and HEAD methods', () => {
    expect(isAllowedRedirectMethod('GET')).toBe(true);
    expect(isAllowedRedirectMethod('HEAD')).toBe(true);
    expect(isAllowedRedirectMethod('POST')).toBe(false);
    expect(isAllowedRedirectMethod('PUT')).toBe(false);
  });

  it('detects preview bots, crawlers, CLI clients, and prefetch headers', () => {
    expect(isBotOrPrefetchRequest({'user-agent': 'WhatsApp/2.23.20.0 A'})).toBe(true);
    expect(isBotOrPrefetchRequest({'user-agent': 'TelegramBot (like TwitterBot)'})).toBe(true);
    expect(isBotOrPrefetchRequest({'user-agent': 'curl/8.4.0'})).toBe(true);
    expect(isBotOrPrefetchRequest({'sec-purpose': 'prefetch'})).toBe(true);
    expect(
      isBotOrPrefetchRequest({
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
      }),
    ).toBe(false);
  });

  it('dedupes repeated human clicks from the same IP within the short window', () => {
    const headers = {
      'user-agent': 'Mozilla/5.0 Chrome/130.0.0.0',
      'x-forwarded-for': '203.0.113.55',
    };
    const t0 = 1_700_000_000_000;
    expect(shouldCountClick('GET', headers, 'menu', undefined, t0)).toBe(true);
    expect(shouldCountClick('GET', headers, 'menu', undefined, t0 + 2_000)).toBe(false);
    expect(shouldCountClick('GET', headers, 'menu', undefined, t0 + 11_000)).toBe(true);
    expect(shouldCountClick('HEAD', headers, 'menu', undefined, t0 + 25_000)).toBe(false);
  });
});
