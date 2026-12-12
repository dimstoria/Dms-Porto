import QRCode from 'qrcode';

export async function generateQrDataUrl(shortUrl: string, width = 224): Promise<string> {
  return QRCode.toDataURL(shortUrl, {
    width,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#181613',
      light: '#FFFFFF',
    },
  });
}

export async function downloadQrPng(shortUrl: string, code = 'ringkas'): Promise<void> {
  const dataUrl = await generateQrDataUrl(shortUrl, 512);
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = `qr-rks-${code}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
