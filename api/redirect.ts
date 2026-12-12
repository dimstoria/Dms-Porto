import type {VercelRequest, VercelResponse} from '@vercel/node';
import {findLinkByCode, incrementClicks} from '../lib/db.js';

const NOT_FOUND_MESSAGE = 'Short link tidak ditemukan.';
const UNAVAILABLE_MESSAGE = 'Gagal memuat tautan. Silakan coba lagi.';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  if (!code) {
    res.status(404).send(NOT_FOUND_MESSAGE);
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
    res.status(404).send(NOT_FOUND_MESSAGE);
    return;
  }

  try {
    await incrementClicks(code);
  } catch (err) {
    console.error('Failed to increment clicks:', err);
  }

  res.setHeader('Cache-Control', 'no-store');
  res.redirect(302, link.originalUrl);
}
