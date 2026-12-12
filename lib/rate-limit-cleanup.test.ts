import {beforeEach, describe, expect, it, vi} from 'vitest';

const db = vi.hoisted(() => ({
  incrementRateLimit: vi.fn(),
  cleanupExpiredRateLimits: vi.fn(),
  RATE_LIMIT_CLEANUP_BATCH_SIZE: 500,
  RATE_LIMIT_CLEANUP_MAX_ROWS: 5000,
}));

vi.mock('./db.js', () => db);

import {checkRateLimit} from './rate-limit.js';

describe('checkRateLimit cleanup behaviour', () => {
  beforeEach(() => {
    db.incrementRateLimit.mockReset();
    db.cleanupExpiredRateLimits.mockReset();
    db.incrementRateLimit.mockResolvedValue({
      count: 2,
      windowStart: new Date('2026-12-12T10:00:00.000Z'),
    });
  });

  it('does not run cleanup on the request path', async () => {
    const decision = await checkRateLimit({'x-real-ip': '203.0.113.11'}, {});

    expect(decision).toMatchObject({allowed: true, limit: 20, remaining: 18});
    expect(db.cleanupExpiredRateLimits).not.toHaveBeenCalled();
  });

  it('is not affected by cleanup failures because cleanup is not called', async () => {
    db.cleanupExpiredRateLimits.mockRejectedValue(new Error('delete failed'));

    const decision = await checkRateLimit({'x-real-ip': '203.0.113.11'}, {});

    expect(decision).toMatchObject({allowed: true, limit: 20, remaining: 18});
    expect(db.cleanupExpiredRateLimits).not.toHaveBeenCalled();
  });
});
