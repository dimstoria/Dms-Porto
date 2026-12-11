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

export async function shortenUrl(
  url: string,
  customCode?: string,
): Promise<ShortenResponse> {
  const res = await fetch('/api/shorten', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({url, customCode: customCode || undefined}),
  });

  const data = (await res.json()) as ShortenResponse | ShortenErrorResponse;
  if (!res.ok || !data.ok) {
    throw new Error(('error' in data && data.error) || 'Gagal membuat short link.');
  }
  return data;
}
