import {beforeEach, describe, expect, it, vi} from 'vitest';

const qrcode = vi.hoisted(() => ({
  toDataURL: vi.fn(),
}));

vi.mock('qrcode', () => ({default: qrcode}));

import {generateQrDataUrl} from './qr.js';

describe('generateQrDataUrl', () => {
  beforeEach(() => {
    qrcode.toDataURL.mockReset();
    qrcode.toDataURL.mockResolvedValue('data:image/png;base64,abc');
  });

  it('encodes the full short URL, not just the code', async () => {
    await generateQrDataUrl('https://ringkas.example/abc12');

    expect(qrcode.toDataURL).toHaveBeenCalledWith(
      'https://ringkas.example/abc12',
      expect.objectContaining({width: 224}),
    );
  });

  it('passes a custom width through for large downloads', async () => {
    await generateQrDataUrl('https://rks.biz.id/abc12', 512);
    expect(qrcode.toDataURL).toHaveBeenCalledWith(
      'https://rks.biz.id/abc12',
      expect.objectContaining({width: 512}),
    );
  });
});
