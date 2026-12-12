/**
 * Pemeriksaan penyalahgunaan sebelum tautan dibuat.
 *
 * - `BLOCKED_DOMAINS`: daftar domain (dipisah koma) yang selalu ditolak.
 * - `GOOGLE_SAFE_BROWSING_API_KEY`: opsional. Bila diisi, URL dicek ke
 *   Google Safe Browsing v4. Tanpa kunci ini, hanya denylist lokal yang
 *   berjalan dan pembuatan tautan tetap bisa dipakai.
 *
 * Kegagalan jaringan ke Safe Browsing tidak memblokir semua pengguna;
 * error dicatat dan tautan tetap dibuat. Ini pilihan ketersediaan, bukan
 * pengganti moderasi manusia.
 */

export interface AbuseCheck {
  allowed: boolean;
  reason?: string;
}

const SAFE_BROWSING_ENDPOINT = 'https://safebrowsing.googleapis.com/v4/threatMatches:find';

function normalizedHost(value: string): string {
  return value.trim().toLowerCase().replace(/^\.+/, '');
}

export function parseBlockedDomains(raw = process.env.BLOCKED_DOMAINS): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split(/[\s,;]+/)
        .map(normalizedHost)
        .filter(Boolean),
    ),
  );
}

export function isBlockedHost(hostname: string, blockedDomains: string[]): boolean {
  const host = normalizedHost(hostname);
  return blockedDomains.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
}

function safeBrowsingRequest(url: string): RequestInit {
  return {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      client: {
        clientId: 'ringkas',
        clientVersion: '1.0.0',
      },
      threatInfo: {
        threatTypes: [
          'MALWARE',
          'SOCIAL_ENGINEERING',
          'UNWANTED_SOFTWARE',
          'POTENTIALLY_HARMFUL_APPLICATION',
        ],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{url}],
      },
    }),
    signal: AbortSignal.timeout(3500),
  };
}

export async function checkUrlAbuse(
  url: string,
  options: {blockedDomains?: string[]; apiKey?: string} = {},
): Promise<AbuseCheck> {
  let hostname: string;
  try {
    hostname = new URL(url).hostname;
  } catch {
    return {allowed: false, reason: 'Alamat URL tidak valid.'};
  }

  const blockedDomains = options.blockedDomains ?? parseBlockedDomains();
  if (isBlockedHost(hostname, blockedDomains)) {
    return {
      allowed: false,
      reason: 'Domain tujuan ada di daftar blokir Ringkas. Hubungi pengelola bila ini keliru.',
    };
  }

  const apiKey = (options.apiKey ?? process.env.GOOGLE_SAFE_BROWSING_API_KEY)?.trim();
  if (!apiKey) return {allowed: true};

  try {
    const response = await fetch(
      `${SAFE_BROWSING_ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
      safeBrowsingRequest(url),
    );
    if (!response.ok) {
      console.error('Safe Browsing check failed with status', response.status);
      return {allowed: true};
    }
    const data = (await response.json()) as {matches?: unknown[]};
    if (Array.isArray(data.matches) && data.matches.length > 0) {
      return {
        allowed: false,
        reason:
          'URL tujuan terdeteksi berisiko oleh Google Safe Browsing. Periksa kembali alamatnya.',
      };
    }
    return {allowed: true};
  } catch (err) {
    console.error('Safe Browsing check unavailable:', err);
    return {allowed: true};
  }
}
