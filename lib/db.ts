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
        )`,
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
