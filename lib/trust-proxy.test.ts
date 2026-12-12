import type {Server} from 'node:http';
import express from 'express';
import {afterEach, describe, expect, it} from 'vitest';
import {
  getTrustProxyHops,
  MAX_TRUST_PROXY_HOPS,
  parseTrustProxyHops,
  resolveExpressClientIp,
} from './trust-proxy.js';

describe('parseTrustProxyHops', () => {
  it('defaults to zero when unset, empty, or invalid', () => {
    expect(parseTrustProxyHops(undefined)).toBe(0);
    expect(parseTrustProxyHops(null)).toBe(0);
    expect(parseTrustProxyHops('')).toBe(0);
    expect(parseTrustProxyHops('   ')).toBe(0);
    expect(parseTrustProxyHops('abc')).toBe(0);
    expect(parseTrustProxyHops('1.5')).toBe(0);
    expect(parseTrustProxyHops('1 proxy')).toBe(0);
  });

  it('returns zero for negative values', () => {
    expect(parseTrustProxyHops('-1')).toBe(0);
    expect(parseTrustProxyHops('-10')).toBe(0);
  });

  it('accepts non-negative integer hop counts', () => {
    expect(parseTrustProxyHops('0')).toBe(0);
    expect(parseTrustProxyHops('1')).toBe(1);
    expect(parseTrustProxyHops('2')).toBe(2);
    expect(parseTrustProxyHops(' 3 ')).toBe(3);
    expect(parseTrustProxyHops('01')).toBe(1);
  });

  it('accepts an explicit plus sign', () => {
    expect(parseTrustProxyHops('+1')).toBe(1);
    expect(parseTrustProxyHops('  +2  ')).toBe(2);
  });

  it('accepts values exactly at the ceiling and fails closed above it', () => {
    expect(MAX_TRUST_PROXY_HOPS).toBe(10);
    expect(parseTrustProxyHops('10')).toBe(10);
    expect(parseTrustProxyHops('11')).toBe(0);
    expect(parseTrustProxyHops('+11')).toBe(0);
    expect(parseTrustProxyHops('2147483648')).toBe(0);
    expect(parseTrustProxyHops('999999999999999999999')).toBe(0);
  });
});

describe('getTrustProxyHops', () => {
  it('reads TRUST_PROXY_HOPS from the environment', () => {
    expect(getTrustProxyHops({})).toBe(0);
    expect(getTrustProxyHops({TRUST_PROXY_HOPS: '2'})).toBe(2);
    expect(getTrustProxyHops({TRUST_PROXY_HOPS: '-4'})).toBe(0);
    expect(getTrustProxyHops({TRUST_PROXY_HOPS: '+3'})).toBe(3);
    expect(getTrustProxyHops({TRUST_PROXY_HOPS: '999999999999999999999'})).toBe(0);
  });
});

describe('resolveExpressClientIp', () => {
  it('prefers req.ip when Express resolved one', () => {
    expect(
      resolveExpressClientIp({ip: '198.51.100.2', socket: {remoteAddress: '10.0.0.5'}}),
    ).toBe('198.51.100.2');
  });

  it('falls back to the socket address when req.ip is empty', () => {
    expect(resolveExpressClientIp({ip: '', socket: {remoteAddress: '10.0.0.5'}})).toBe('10.0.0.5');
    expect(resolveExpressClientIp({ip: undefined, socket: {remoteAddress: '10.0.0.5'}})).toBe(
      '10.0.0.5',
    );
    expect(resolveExpressClientIp({socket: {remoteAddress: ' 10.0.0.5 '}})).toBe('10.0.0.5');
  });

  it('returns undefined when neither source has an address', () => {
    expect(resolveExpressClientIp({})).toBeUndefined();
    expect(resolveExpressClientIp({ip: '  ', socket: {remoteAddress: ''}})).toBeUndefined();
  });
});

describe('Express trust proxy behaviour', () => {
  let server: Server | undefined;

  afterEach(async () => {
    await new Promise<void>((resolve) => {
      if (!server) return resolve();
      server.close(() => resolve());
    });
    server = undefined;
  });

  async function requestIp(trustProxyHops: number): Promise<string> {
    const app = express();
    app.set('trust proxy', trustProxyHops);
    app.get('/probe', (req, res) => {
      res.json({ip: resolveExpressClientIp(req) ?? null});
    });

    server = app.listen(0, '127.0.0.1');
    await new Promise<void>((resolve) => server?.once('listening', resolve));

    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Missing test server address');

    const response = await fetch(`http://127.0.0.1:${address.port}/probe`, {
      headers: {'x-forwarded-for': '8.8.8.8'},
    });
    const body = (await response.json()) as {ip: string | null};
    if (!body.ip) throw new Error('Missing resolved IP');
    return body.ip;
  }

  it('ignores a forged X-Forwarded-For header with zero trusted hops', async () => {
    expect(await requestIp(0)).toBe('127.0.0.1');
  });

  it('uses the forwarded address only when one proxy is trusted', async () => {
    expect(await requestIp(1)).toBe('8.8.8.8');
  });
});
