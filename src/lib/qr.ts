import QRCode from 'qrcode';
import {getQrPreset, QR_DOWNLOAD_SIZES, type QrDownloadSize} from './qr-prefs.js';

export interface GenerateQrOptions {
  preset?: string;
  transparent?: boolean;
  withLogo?: boolean;
}

export interface DownloadQrOptions extends GenerateQrOptions {
  size?: number;
}

const LOGO_URL = `${import.meta.env.BASE_URL ?? '/'}favicon.svg`.replace(/\/{2,}/g, '/');

let logoImagePromise: Promise<HTMLImageElement> | null = null;

function loadLogoImage(): Promise<HTMLImageElement> {
  if (!logoImagePromise) {
    logoImagePromise = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Logo QR gagal dimuat.'));
      image.src = LOGO_URL;
    }).catch((err) => {
      logoImagePromise = null;
      throw err;
    });
  }
  return logoImagePromise;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('QR gagal dimuat untuk kompositing.'));
    image.src = src;
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

async function compositeQr(
  baseDataUrl: string,
  width: number,
  options: Required<GenerateQrOptions> & {light: string},
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = width;
  const ctx = canvas.getContext('2d');
  if (!ctx) return baseDataUrl;

  const baseImage = await loadImage(baseDataUrl);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(baseImage, 0, 0, width, width);

  if (options.transparent) {
    const [lightR, lightG, lightB] = hexToRgb(options.light);
    const imageData = ctx.getImageData(0, 0, width, width);
    const pixels = imageData.data;
    for (let i = 0; i < pixels.length; i += 4) {
      // Exact light pixels become transparent; near-white anti-alias
      // fringe within 7 levels of the light color is cleared as well.
      if (
        Math.abs(pixels[i] - lightR) <= 7 &&
        Math.abs(pixels[i + 1] - lightG) <= 7 &&
        Math.abs(pixels[i + 2] - lightB) <= 7
      ) {
        pixels[i + 3] = 0;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }

  let logo: HTMLImageElement | null = null;
  if (options.withLogo) {
    try {
      logo = await loadLogoImage();
    } catch (err) {
      console.error('Logo QR gagal dimuat; QR dibuat tanpa logo:', err);
    }
  }

  if (logo) {
    const logoSize = Math.round(width * 0.22);
    const padding = Math.max(4, Math.round(width * 0.03));
    const patchSize = logoSize + padding * 2;
    const patchX = Math.round((width - patchSize) / 2);
    const patchY = Math.round((width - patchSize) / 2);
    const radius = Math.round(patchSize * 0.18);

    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(patchX, patchY, patchSize, patchSize, radius);
    } else {
      ctx.rect(patchX, patchY, patchSize, patchSize);
    }
    if (options.transparent) {
      ctx.clip();
      ctx.clearRect(patchX, patchY, patchSize, patchSize);
    } else {
      ctx.fillStyle = options.light;
      ctx.fill();
    }
    ctx.restore();

    ctx.drawImage(logo, patchX + padding, patchY + padding, logoSize, logoSize);
  }

  return canvas.toDataURL('image/png');
}

export async function generateQrDataUrl(
  shortUrl: string,
  width = 224,
  options: GenerateQrOptions = {},
): Promise<string> {
  const preset = getQrPreset(options.preset);
  const transparent = options.transparent === true;
  const withLogo = options.withLogo === true;

  const baseDataUrl = await QRCode.toDataURL(shortUrl, {
    width,
    margin: 1,
    errorCorrectionLevel: withLogo ? 'H' : 'M',
    color: {
      dark: preset.dark,
      light: preset.light,
    },
  });

  if (!transparent && !withLogo) return baseDataUrl;
  if (typeof document === 'undefined') return baseDataUrl;

  return compositeQr(baseDataUrl, width, {
    preset: preset.id,
    transparent,
    withLogo,
    light: preset.light,
  });
}

export async function downloadQrPng(
  shortUrl: string,
  code = 'ringkas',
  options: DownloadQrOptions = {},
): Promise<void> {
  const size: QrDownloadSize = QR_DOWNLOAD_SIZES.includes(options.size as QrDownloadSize)
    ? (options.size as QrDownloadSize)
    : 512;
  const dataUrl = await generateQrDataUrl(shortUrl, size, options);
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = `qr-rks-${code}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
