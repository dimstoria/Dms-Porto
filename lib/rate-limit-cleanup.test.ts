import {afterEach, describe, expect, it, vi} from 'vitest';

const db = vi.hoisted(() => ({
  incrementRateLimit: vi.fn(),
  cleanupExpiredRateLimits: vi.fn(),
  RATE_LIMIT_CLEANUP_BATCH_SIZE: 500,
  RATE_LIMIT_CLEANUP_MAX_ROWS: 5000,
}));

vi.mock('./db.js', () => db);

describe('checkRateLimit cleanup failures', () => {
  afterEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it('still returns the rate-limit decision when cleanup fails', async () => {
    db.incrementRateLimit.mockReset();
    db.cleanupExpiredRateLimits.mockReset();
    db.incrementRateLimit.mockResolvedValue({
      count: 2,
      windowStart: new Date('2026-12-12T10:00:00.000Z'),
    });
    db.cleanupExpiredRateLimits.mockRejectedValue(new Error('delete failed'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const {checkRateLimit} = await import('./rate-limit.js');
    const decision = await checkRateLimit({'x-real-ip': '203.0.113.11'}, {});

    expect(decision).toMatchObject({allowed: true, limit: 10, remaining: 8});
    expect(db.cleanupExpiredRateLimits).toHaveBeenCalledWith(86_400, {
      batchSize: 500,
      maxRows: 5000,
    });
    expect(errorSpy).toHaveBeenCalled();
  });
});
