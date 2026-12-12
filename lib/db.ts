import {Pool, type QueryResultRow} from 'pg';

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
      throw new Error('DATABASE_URL is required');
    }
    pool = new Pool({
      connectionString,
      ssl: /sslmode=require|supabase|neon\.tech|vercel-storage/i.test(connectionString)
        ? {rejectUnauthorized: false}
        : undefined,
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
          ON rate_limits (window_start)`,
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
    [code, originalUrl],
  );
  return mapRow(result.rows[0]);
}

export async function codeExists(code: string): Promise<boolean> {
  await ensureSchema();
  const result = await getPool().query('SELECT 1 FROM links WHERE code = $1', [code]);
  return (result.rowCount ?? 0) > 0;
}

export async function findLinkByCode(code: string): Promise<LinkRecord | null> {
  await ensureSchema();
  const result = await getPool().query<LinkRow>('SELECT * FROM links WHERE code = $1', [code]);
  return result.rows[0] ? mapRow(result.rows[0]) : null;
}

export async function incrementClicks(code: string): Promise<void> {
  await getPool().query('UPDATE links SET clicks = clicks + 1 WHERE code = $1', [code]);
}

export interface RateLimitRecord {
  count: number;
  windowStart: Date;
}

interface RateLimitRow extends QueryResultRow {
  count: number;
  window_start: Date | string;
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

export async function deleteExpiredRateLimits(olderThanSeconds: number): Promise<number> {
  await ensureSchema();
  const result = await getPool().query(
    `DELETE FROM rate_limits
     WHERE window_start < now() - ($1::double precision * interval '1 second')`,
    [olderThanSeconds],
  );
  return result.rowCount ?? 0;
}
