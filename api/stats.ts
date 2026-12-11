import type {VercelRequest, VercelResponse} from '@vercel/node';
import {findLinkByCode} from '../lib/db.js';
import {isValidShortCode} from '../lib/shorten.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ok: false, error: 'Method not allowed.'});
    return;
  }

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
}
