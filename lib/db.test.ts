import {beforeEach, describe, expect, it, vi} from 'vitest';

const pg = vi.hoisted(() => ({
  poolQuery: vi.fn(),
  poolOn: vi.fn(),
  clientQuery: vi.fn(),
  connect: vi.fn(),
  release: vi.fn(),
}));

vi.mock('pg', () => ({
  Pool: class {
    query = pg.poolQuery;
    on = pg.poolOn;
    connect = pg.connect;
  },
}));

process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/ringkas';

import {cleanupExpiredRateLimits} from './db.js';

type QueryCall = [string, unknown[]?];

function asQueryCall(call: unknown[]): QueryCall {
  return [String(call[0]), call[1] as unknown[] | undefined];
}

function clientQueryMock(lockAcquired: boolean, deleteCounts: number[]) {
  let deleteIndex = 0;
  return vi.fn((sql: string) => {
    if (sql.includes('pg_try_advisory_lock')) {
      return Promise.resolve({rows: [{locked: lockAcquired}], rowCount: 1});
    }
    if (sql.includes('pg_advisory_unlock')) {
      return Promise.resolve({rows: [{pg_advisory_unlock: true}], rowCount: 1});
    }
    if (sql.includes('DELETE FROM rate_limits')) {
      const rowCount = deleteCounts[Math.min(deleteIndex, deleteCounts.length - 1)] ?? 0;
      deleteIndex += 1;
      return Promise.resolve({rows: [], rowCount});
    }
    return Promise.resolve({rows: [], rowCount: 0});
  });
}

function deleteCalls(): QueryCall[] {
  return pg.clientQuery.mock.calls
    .map(asQueryCall)
    .filter(([sql]) => sql.includes('DELETE FROM rate_limits'));
}

describe('cleanupExpiredRateLimits', () => {
  beforeEach(() => {
    pg.poolQuery.mockReset();
    pg.poolQuery.mockResolvedValue({rows: [], rowCount: 0});
    pg.clientQuery.mockReset();
    pg.connect.mockReset();
    pg.release.mockReset();
    pg.connect.mockResolvedValue({query: pg.clientQuery, release: pg.release});
  });

  it('deletes in bounded batches until a partial batch', async () => {
    pg.clientQuery.mockImplementation(clientQueryMock(true, [2, 2, 1]));

    const deleted = await cleanupExpiredRateLimits(86_400, {batchSize: 2, maxRows: 5});

    expect(deleted).toBe(5);
    expect(deleteCalls()).toHaveLength(3);
    expect(deleteCalls().map(([, params]) => params)).toEqual([
      [86_400, 2],
      [86_400, 2],
      [86_400, 1],
    ]);
    expect(deleteCalls()[0][0]).toContain('LIMIT $2');
    expect(deleteCalls()[0][0]).toContain('ORDER BY window_start');
    expect(pg.poolOn).toHaveBeenCalledWith('error', expect.any(Function));
  });

  it('stops at maxRows even when every batch is full', async () => {
    pg.clientQuery.mockImplementation(clientQueryMock(true, [2, 2, 2]));

    const deleted = await cleanupExpiredRateLimits(86_400, {batchSize: 2, maxRows: 4});

    expect(deleted).toBe(4);
    expect(deleteCalls()).toHaveLength(2);
  });

  it('releases the advisory lock and client after cleaning', async () => {
    pg.clientQuery.mockImplementation(clientQueryMock(true, [1]));

    await cleanupExpiredRateLimits(86_400, {batchSize: 2, maxRows: 5});

    const sqls = pg.clientQuery.mock.calls.map(([sql]) => String(sql));
    expect(sqls[0]).toContain('pg_try_advisory_lock');
    expect(sqls.at(-1)).toContain('pg_advisory_unlock');
    expect(pg.release).toHaveBeenCalledTimes(1);
  });

  it('does nothing when another instance already holds the cleanup lock', async () => {
    pg.clientQuery.mockImplementation(clientQueryMock(false, [2]));

    const deleted = await cleanupExpiredRateLimits(86_400, {batchSize: 2, maxRows: 5});

    expect(deleted).toBe(0);
    expect(deleteCalls()).toHaveLength(0);
    expect(pg.release).toHaveBeenCalledTimes(1);
  });
});
