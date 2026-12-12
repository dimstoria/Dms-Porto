import {timingSafeEqual} from 'node:crypto';
import type {VercelRequest, VercelResponse} from '@vercel/node';
import {
  cleanupExpiredRateLimits,
  RATE_LIMIT_CLEANUP_BATCH_SIZE,
  RATE_LIMIT_CLEANUP_MAX_ROWS,
} from '../lib/db.js';
import {getRateLimitConfig, rateLimitCleanupAgeSeconds} from '../lib/rate-limit.js';

function tokenMatches(candidate: string, secret: string): boolean {
  const candidateBuffer = Buffer.from(candidate);
  const secretBuffer = Buffer.from(secret);
  return candidateBuffer.length === secretBuffer.length && timingSafeEqual(candidateBuffer, secretBuffer);
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ok: false, error: 'Method not allowed.'});
    return;
  }

  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    console.error('CRON_SECRET is not configured; refusing cleanup request.');
    res.status(503).json({ok: false, error: 'Cleanup belum dikonfigurasi.'});
    return;
  }

  const authorization = req.headers.authorization;
  const candidate = typeof authorization === 'string' ? authorization : '';
  if (!candidate.startsWith('Bearer ') || !tokenMatches(candidate.slice('Bearer '.length), secret)) {
    res.status(401).json({ok: false, error: 'Tidak terotorisasi.'});
    return;
  }

  try {
    const config = getRateLimitConfig();
    const deleted = await cleanupExpiredRateLimits(rateLimitCleanupAgeSeconds(config.windowSeconds), {
      batchSize: RATE_LIMIT_CLEANUP_BATCH_SIZE,
      maxRows: RATE_LIMIT_CLEANUP_MAX_ROWS,
    });
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ok: true, deleted});
  } catch (err) {
    console.error('Rate limit cleanup failed:', err);
    res.status(500).json({ok: false, error: 'Cleanup gagal dijalankan.'});
  }
}
