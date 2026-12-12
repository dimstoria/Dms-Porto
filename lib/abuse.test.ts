import {describe, expect, it} from 'vitest';
import {checkUrlAbuse, isBlockedHost, parseBlockedDomains} from './abuse.js';

describe('abuse protection', () => {
  it('parses blocked domains and matches exact host or subdomains', () => {
    const list = parseBlockedDomains('Phish.Example, scam.test; bad.org');
    expect(list).toEqual(['phish.example', 'scam.test', 'bad.org']);
    expect(isBlockedHost('phish.example', list)).toBe(true);
    expect(isBlockedHost('login.phish.example', list)).toBe(true);
    expect(isBlockedHost('notphish.example', list)).toBe(false);
  });

  it('rejects URLs on blocked domains without needing Safe Browsing API key', async () => {
    const result = await checkUrlAbuse('https://login.phish.example/verify', {
      blockedDomains: ['phish.example'],
      apiKey: '',
    });
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain('daftar blokir');
  });

  it('allows clean URLs when not blocked and no Safe Browsing key is set', async () => {
    const result = await checkUrlAbuse('https://example.com/katalog', {
      blockedDomains: ['phish.example'],
      apiKey: '',
    });
    expect(result).toEqual({allowed: true});
  });
});
