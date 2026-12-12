import {Pool, type QueryResultRow} from 'pg';

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
      throw new Error('DATABASE_URL is required');
    }
    const needsSsl = /sslmode=(require|verify-ca|verify-full)|supabase|neon\.tech|vercel-storage/i.test(
      connectionString,
    );
    const rejectUnauthorized = process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false';
    pool = new Pool({
      connectionString,
      ssl: needsSsl ? {rejectUnauthorized} : undefined,
    });
    pool.on('error', (err) => {
      // Koneksi idle bisa diputus oleh restart/failover database. Tanpa
      // listener ini, error tersebut menjadi uncaught dan mematikan proses.
      console.error('idle pg client error:', err);
    });
  }
  return pool;
}

let schemaReady: Promise<void> | null = null;

function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS links (
          code TEXT PRIMARY KEY,
          original_url TEXT NOT NULL,
          clicks INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS rate_limits (
          client_key TEXT PRIMARY KEY,
          window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
          count INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS rate_limits_window_start_idx
          ON rate_limits (window_start);
        CREATE INDEX IF NOT EXISTS links_lower_code_idx
          ON links (lower(code));
        CREATE TABLE IF NOT EXISTS abuse_reports (
          id BIGSERIAL PRIMARY KEY,
          code TEXT NOT NULL,
          reason TEXT NOT NULL,
          details TEXT NOT NULL DEFAULT '',
          reporter_key TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS abuse_reports_code_idx
          ON abuse_reports (lower(code))`,
      )
      .then(() => undefined)
      .catch((err) => {
        schemaReady = null;
        throw err;
      });
  }
  return schemaReady;
}

export interface LinkRecord {
  code: string;
  originalUrl: string;
  clicks: number;
  createdAt: string;
}

interface LinkRow extends QueryResultRow {
  code: string;
  original_url: string;
  clicks: number;
  created_at: Date | string;
}

function mapRow(row: LinkRow): LinkRecord {
  return {
    code: row.code,
    originalUrl: row.original_url,
    clicks: row.clicks,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export async function insertLink(code: string, originalUrl: string): Promise<LinkRecord> {
  await ensureSchema();
  const result = await getPool().query<LinkRow>(
    'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *',
    [code.toLowerCase(), originalUrl],
  );
  return mapRow(result.rows[0]);
}

export async function findLinkByCode(code: string): Promise<LinkRecord | null> {
  await ensureSchema();
  const result = await getPool().query<LinkRow>(
    'SELECT * FROM links WHERE lower(code) = lower($1) ORDER BY created_at LIMIT 1',
    [code],
  );
  return result.rows[0] ? mapRow(result.rows[0]) : null;
}

export async function incrementClicks(code: string): Promise<void> {
  await getPool().query(
    'UPDATE links SET clicks = clicks + 1 WHERE lower(code) = lower($1)',
    [code],
  );
}

export interface RateLimitRecord {
  count: number;
  windowStart: Date;
}

interface RateLimitRow extends QueryResultRow {
  count: number;
  window_start: Date | string;
}

export async function getRateLimit(
  clientKey: string,
  windowSeconds: number,
): Promise<RateLimitRecord | null> {
  await ensureSchema();
  const result = await getPool().query<RateLimitRow>(
    `SELECT count, window_start
     FROM rate_limits
     WHERE client_key = $1
       AND window_start > now() - ($2::double precision * interval '1 second')`,
    [clientKey, windowSeconds],
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    count: row.count,
    windowStart: row.window_start instanceof Date ? row.window_start : new Date(row.window_start),
  };
}

export async function incrementRateLimit(
  clientKey: string,
  windowSeconds: number,
): Promise<RateLimitRecord> {
  await ensureSchema();
  const result = await getPool().query<RateLimitRow>(
    `INSERT INTO rate_limits (client_key, window_start, count)
     VALUES ($1, now(), 1)
     ON CONFLICT (client_key) DO UPDATE SET
       count = CASE
         WHEN rate_limits.window_start <= now() - ($2::double precision * interval '1 second')
           THEN 1
         ELSE rate_limits.count + 1
       END,
       window_start = CASE
         WHEN rate_limits.window_start <= now() - ($2::double precision * interval '1 second')
           THEN now()
         ELSE rate_limits.window_start
       END
     RETURNING count, window_start`,
    [clientKey, windowSeconds],
  );
  const row = result.rows[0];
  return {
    count: row.count,
    windowStart: row.window_start instanceof Date ? row.window_start : new Date(row.window_start),
  };
}

export const RATE_LIMIT_CLEANUP_BATCH_SIZE = 500;
export const RATE_LIMIT_CLEANUP_MAX_ROWS = 5000;
const RATE_LIMIT_CLEANUP_LOCK_KEY = 918273645;

export interface RateLimitCleanupOptions {
  batchSize?: number;
  maxRows?: number;
}

function positiveInteger(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isInteger(value) && value > 0 ? value : fallback;
}

export async function cleanupExpiredRateLimits(
  olderThanSeconds: number,
  options: RateLimitCleanupOptions = {},
): Promise<number> {
  await ensureSchema();

  const batchSize = positiveInteger(options.batchSize, RATE_LIMIT_CLEANUP_BATCH_SIZE);
  const maxRows = positiveInteger(options.maxRows, RATE_LIMIT_CLEANUP_MAX_ROWS);
  const client = await getPool().connect();

  let locked = false;
  try {
    const lockResult = await client.query<{locked: boolean}>(
      'SELECT pg_try_advisory_lock($1) AS locked',
      [RATE_LIMIT_CLEANUP_LOCK_KEY],
    );
    locked = lockResult.rows[0]?.locked === true;
    if (!locked) return 0;

    let deleted = 0;
    while (deleted < maxRows) {
      const currentBatchSize = Math.min(batchSize, maxRows - deleted);
      const result = await client.query(
        `DELETE FROM rate_limits
         WHERE ctid IN (
           SELECT ctid FROM rate_limits
           WHERE window_start < now() - ($1::double precision * interval '1 second')
           ORDER BY window_start
           LIMIT $2
         )`,
        [olderThanSeconds, currentBatchSize],
      );
      const deletedInBatch = result.rowCount ?? 0;
      deleted += deletedInBatch;
      if (deletedInBatch < currentBatchSize) break;
    }
    return deleted;
  } finally {
    if (locked) {
      try {
        await client.query('SELECT pg_advisory_unlock($1)', [RATE_LIMIT_CLEANUP_LOCK_KEY]);
      } catch {
        // release() below returns the session to the pool, so a lock that
        // failed to unlock survives until the session ends or the pool's
        // idle timeout closes it; it clears on its own, not immediately.
      }
    }
    client.release();
  }
}

export async function insertAbuseReport(
  code: string,
  reason: string,
  details: string,
  reporterKey: string,
): Promise<void> {
  await ensureSchema();
  await getPool().query(
    'INSERT INTO abuse_reports (code, reason, details, reporter_key) VALUES ($1, $2, $3, $4)',
    [code.toLowerCase(), reason, details, reporterKey],
  );
}
