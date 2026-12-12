import 'dotenv/config';
import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import type {ViteDevServer} from 'vite';
import {findLinkByCode, incrementClicks} from './lib/db.js';
import {checkRateLimit, rateLimitMessage} from './lib/rate-limit.js';
import {createShortLink, isValidHttpUrl, isValidShortCode, ShortenError} from './lib/shorten.js';
import {getTrustProxyHops, resolveExpressClientIp} from './lib/trust-proxy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

// Single-segment paths that are never short codes — skip the DB lookup and
// let the request fall through to static/SPA handling instead.
const RESERVED_PATH_SEGMENTS = new Set([
  'api',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
]);

function isShortCodeCandidate(segment: string): boolean {
  if (RESERVED_PATH_SEGMENTS.has(segment)) return false;
  if (segment.startsWith('@')) return false; // Vite dev client paths (@vite, @react-refresh, ...)
  if (segment.includes('.')) return false; // static files (robots.txt, anything.ext)
  return true;
}

function resolveBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  return `${req.protocol}://${req.get('host') || `localhost:${PORT}`}`;
}

function injectCanonicalMetadata(html: string, req: Request): string {
  const baseUrl = resolveBaseUrl(req);
  return html.replaceAll('https://your-domain.com/', `${baseUrl}/`);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', getTrustProxyHops());
  app.use(express.json({limit: '100kb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true, service: 'ringkas'});
  });

  app.get('/api/stats', async (req: Request, res: Response) => {
    const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
    if (!code || !isValidShortCode(code)) {
      res.status(400).json({ok: false, error: 'Kode tautan tidak valid.'});
      return;
    }

    try {
      const link = await findLinkByCode(code);
      if (!link) {
        res.status(404).json({ok: false, error: 'Tautan tidak ditemukan.'});
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        ok: true,
        code: link.code,
        clicks: link.clicks,
        createdAt: link.createdAt,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ok: false, error: 'Gagal memuat statistik tautan.'});
    }
  });

  app.post('/api/shorten', async (req: Request, res: Response) => {
    try {
      const limit = await checkRateLimit(req.headers, process.env, resolveExpressClientIp(req));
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
  });

  // Short-link redirect — checked before static/SPA handling so a real
  // Vite dev asset request is never shadowed by a DB lookup, and so a
  // SPA fallback never swallows a valid redirect first.
  app.get('/:code', async (req: Request, res: Response, next: NextFunction) => {
    const {code} = req.params;
    if (!isShortCodeCandidate(code)) {
      next();
      return;
    }

    let link;
    try {
      link = await findLinkByCode(code);
    } catch (err) {
      console.error('Redirect lookup failed:', err);
      res.status(500).send('Gagal memuat tautan. Silakan coba lagi.');
      return;
    }

    if (!link) {
      next();
      return;
    }

    try {
      await incrementClicks(code);
    } catch (err) {
      console.error('Failed to increment clicks:', err);
    }

    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, link.originalUrl);
  });

  const isProd = process.env.NODE_ENV === 'production';
  let vite: ViteDevServer | undefined;

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, {index: false}));
  }

  app.use(async (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }
    try {
      const indexPath = isProd
        ? path.join(path.resolve(__dirname, 'dist'), 'index.html')
        : path.resolve(__dirname, 'index.html');
      if (isProd && !fs.existsSync(indexPath)) {
        res.status(404).send('Build output not found.');
        return;
      }
      const rawHtml = fs.readFileSync(indexPath, 'utf8');
      const html = isProd ? rawHtml : await vite!.transformIndexHtml(req.originalUrl, rawHtml);
      res
        .status(200)
        .set({'Content-Type': 'text/html; charset=utf-8'})
        .end(injectCanonicalMetadata(html, req));
    } catch (err) {
      if (!isProd) vite!.ssrFixStacktrace(err as Error);
      next(err);
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ringkas server running at http://0.0.0.0:${PORT}`);
  });
}

void startServer();
