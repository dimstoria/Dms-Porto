export interface ShortenResponse {
  ok: true;
  code: string;
  originalUrl: string;
  shortUrl: string;
}

export interface ShortenErrorResponse {
  ok: false;
  error: string;
}

export interface LinkStatsResponse {
  ok: true;
  code: string;
  clicks: number;
  createdAt?: string;
}

const NETWORK_ERROR_MESSAGE =
  'Belum berhasil membuat link karena kendala koneksi atau server. Silakan coba lagi.';

export async function shortenUrl(
  url: string,
  customCode?: string,
): Promise<ShortenResponse> {
  let res: Response;
  try {
    res = await fetch('/api/shorten', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({url, customCode: customCode || undefined}),
    });
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }

  let data: ShortenResponse | ShortenErrorResponse | null = null;
  try {
    data = (await res.json()) as ShortenResponse | ShortenErrorResponse;
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }

  if (!res.ok || !data || !data.ok) {
    if (res.status >= 500) {
      throw new Error(NETWORK_ERROR_MESSAGE);
    }
    throw new Error((data && 'error' in data && data.error) || NETWORK_ERROR_MESSAGE);
  }
  return data;
}

export async function fetchLinkStats(code: string): Promise<LinkStatsResponse | null> {
  try {
    const res = await fetch(`/api/stats?code=${encodeURIComponent(code)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as LinkStatsResponse | {ok?: false};
    if (!data || data.ok !== true || typeof data.clicks !== 'number') {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}
