/**
 * Path dan nama aset yang tidak boleh dipakai sebagai kode tautan pendek.
 * Satu sumber untuk server, API, dan frontend. Extension punya salinan
 * kecil sendiri karena berjalan sebagai JavaScript biasa di browser.
 */
export const RESERVED_CODES = new Set([
  'api',
  'favicon.ico',
  'favicon.svg',
  'logo-ringkas-lockup.png',
  'logo-ringkas-lockup.svg',
  'og-image.png',
  'report-abuse',
  'robots.txt',
  'sitemap.xml',
]);

export function isReservedCode(code: string): boolean {
  return RESERVED_CODES.has(code.trim().toLowerCase());
}
