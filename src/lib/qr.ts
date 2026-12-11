import QRCode from 'qrcode';
import {formatFullShortUrl} from './links.js';

export async function generateQrDataUrl(code: string, width = 224): Promise<string> {
  const payload = formatFullShortUrl(code);
  return QRCode.toDataURL(payload, {
    width,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#181613',
      light: '#FFFFFF',
    },
  });
}

export async function downloadQrPng(code: string): Promise<void> {
  const dataUrl = await generateQrDataUrl(code, 512);
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = `qr-rks-${code}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
