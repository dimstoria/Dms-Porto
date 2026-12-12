import type {VercelRequest, VercelResponse} from '@vercel/node';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

const db = vi.hoisted(() => ({
  findLinkByCode: vi.fn(),
  incrementClicks: vi.fn(),
}));

vi.mock('../lib/db.js', () => db);

import handler from './redirect.js';

interface FakeResponse {
  statusCode: number;
  body?: unknown;
  headers: Record<string, string | number>;
  redirectStatus?: number;
  redirectUrl?: string;
  status(code: number): FakeResponse;
  send(body: unknown): FakeResponse;
  setHeader(name: string, value: string | number): FakeResponse;
  redirect(status: number, url: string): FakeResponse;
}

function createResponse(): FakeResponse {
  return {
    statusCode: 0,
    headers: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    redirect(status, url) {
      this.redirectStatus = status;
      this.redirectUrl = url;
      return this;
    },
  };
}

function createRequest(code?: string): VercelRequest {
  return {query: code === undefined ? {} : {code}} as unknown as VercelRequest;
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe('GET /api/redirect', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    db.findLinkByCode.mockReset();
    db.incrementClicks.mockReset();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('answers 404 when the code is missing or unknown', async () => {
    const missing = createResponse();
    await handler(createRequest(), missing as unknown as VercelResponse);
    expect(missing.statusCode).toBe(404);

    db.findLinkByCode.mockResolvedValue(null);
    const unknown = createResponse();
    await handler(createRequest('nope1'), unknown as unknown as VercelResponse);
    expect(unknown.statusCode).toBe(404);
    expect(db.incrementClicks).not.toHaveBeenCalled();
  });

  it('waits for the click update before redirecting', async () => {
    db.findLinkByCode.mockResolvedValue({
      code: 'abc12',
      originalUrl: 'https://example.com/tujuan',
      clicks: 0,
      createdAt: '2026-12-12T10:00:00.000Z',
    });

    let finishUpdate: (() => void) | undefined;
    db.incrementClicks.mockReturnValue(
      new Promise<void>((resolve) => {
        finishUpdate = resolve;
      }),
    );

    const res = createResponse();
    const pending = handler(createRequest('abc12'), res as unknown as VercelResponse);
    await flush();

    expect(db.incrementClicks).toHaveBeenCalledWith('abc12');
    expect(res.redirectUrl).toBeUndefined();

    finishUpdate?.();
    await pending;
    expect(res.redirectStatus).toBe(302);
    expect(res.redirectUrl).toBe('https://example.com/tujuan');
  });

  it('still redirects when the click update fails', async () => {
    db.findLinkByCode.mockResolvedValue({
      code: 'abc12',
      originalUrl: 'https://example.com/tujuan',
      clicks: 0,
      createdAt: '2026-12-12T10:00:00.000Z',
    });
    db.incrementClicks.mockRejectedValue(new Error('write failed'));

    const res = createResponse();
    await handler(createRequest('abc12'), res as unknown as VercelResponse);

    expect(res.redirectStatus).toBe(302);
    expect(res.redirectUrl).toBe('https://example.com/tujuan');
    expect(res.headers['Cache-Control']).toBe('no-store');
    expect(errorSpy).toHaveBeenCalled();
  });

  it('answers a clean 500 when the database lookup fails', async () => {
    db.findLinkByCode.mockRejectedValue(new Error('password=supersecret connection refused'));

    const res = createResponse();
    await handler(createRequest('abc12'), res as unknown as VercelResponse);

    expect(res.statusCode).toBe(500);
    expect(res.body).toBe('Gagal memuat tautan. Silakan coba lagi.');
    expect(String(res.body)).not.toContain('supersecret');
    expect(res.redirectUrl).toBeUndefined();
    expect(errorSpy).toHaveBeenCalled();
  });
});
