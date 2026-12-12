import type {VercelRequest, VercelResponse} from '@vercel/node';
import {findLinkByCode, incrementClicks} from '../lib/db.js';
import {NOT_FOUND_HEADERS, NOT_FOUND_HTML} from '../lib/not-found.js';
import {
  isAllowedRedirectMethod,
  REDIRECT_CACHE_CONTROL,
  shouldCountClick,
} from '../lib/redirect-helper.js';
import {isValidShortCode} from '../lib/shorten.js';

const UNAVAILABLE_MESSAGE = 'Gagal memuat tautan. Silakan coba lagi.';

function sendNotFound(res: VercelResponse): void {
  for (const [name, value] of Object.entries(NOT_FOUND_HEADERS)) {
    res.setHeader(name, value);
  }
  res.status(404).send(NOT_FOUND_HTML);
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!isAllowedRedirectMethod(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).send('Method not allowed.');
    return;
  }

  const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
  if (!code || !isValidShortCode(code)) {
    sendNotFound(res);
    return;
  }

  let link;
  try {
    link = await findLinkByCode(code);
  } catch (err) {
    console.error('Redirect lookup failed:', err);
    res.status(500).send(UNAVAILABLE_MESSAGE);
    return;
  }

  if (!link) {
    sendNotFound(res);
    return;
  }

  if (shouldCountClick(req.method, req.headers ?? {}, link.code)) {
    try {
      await incrementClicks(link.code);
    } catch (err) {
      console.error('Failed to increment clicks:', err);
    }
  }

  res.setHeader('Cache-Control', REDIRECT_CACHE_CONTROL);
  res.redirect(302, link.originalUrl);
}
