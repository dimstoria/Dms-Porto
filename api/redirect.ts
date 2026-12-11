import type {VercelRequest, VercelResponse} from '@vercel/node';
import {findLinkByCode, incrementClicks} from '../lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  if (!code) {
    res.status(404).send('Short link tidak ditemukan.');
    return;
  }

  const link = await findLinkByCode(code);
  if (!link) {
    res.status(404).send('Short link tidak ditemukan.');
    return;
  }

  void incrementClicks(code);
  res.setHeader('Cache-Control', 'no-store');
  res.redirect(302, link.originalUrl);
}
