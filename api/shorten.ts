import type {VercelRequest, VercelResponse} from '@vercel/node';
import {checkRateLimit, rateLimitMessage} from '../lib/rate-limit.js';
import {createShortLink, isValidHttpUrl, ShortenError} from '../lib/shorten.js';

function resolveBaseUrl(req: VercelRequest): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  const proto = (req.headers['x-forwarded-proto'] as string | undefined) || 'https';
  const host = req.headers.host || '';
  return `${proto}://${host}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ok: false, error: 'Method not allowed.'});
    return;
  }

  try {
    const limit = await checkRateLimit(req.headers);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      res.status(429).json({ok: false, error: rateLimitMessage(limit)});
      return;
    }
  } catch (err) {
    console.error('Rate limit check failed:', err);
    res.status(500).json({
      ok: false,
      error: 'Belum berhasil membuat link karena kendala koneksi atau server. Silakan coba lagi.',
    });
    return;
  }

  const body = (req.body || {}) as {url?: unknown; customCode?: unknown};
  const url = typeof body.url === 'string' ? body.url.trim() : '';
  const customCodeRaw = typeof body.customCode === 'string' ? body.customCode.trim() : '';

  if (!url || !isValidHttpUrl(url)) {
    res.status(400).json({
      ok: false,
      error: 'Masukkan alamat URL lengkap yang diawali https:// atau http://.',
    });
    return;
  }

  try {
    const link = await createShortLink(url, customCodeRaw || undefined);
    const baseUrl = resolveBaseUrl(req);
    res.status(201).json({
      ok: true,
      code: link.code,
      originalUrl: link.originalUrl,
      shortUrl: `${baseUrl}/${link.code}`,
    });
  } catch (err) {
    if (err instanceof ShortenError) {
      res.status(err.status).json({ok: false, error: err.message});
      return;
    }
    console.error(err);
    res.status(500).json({
      ok: false,
      error: 'Belum berhasil membuat link karena kendala koneksi atau server. Silakan coba lagi.',
    });
  }
}
