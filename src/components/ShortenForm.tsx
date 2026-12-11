import {Check, Copy, Link, Loader2, Settings2} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {shortenUrl} from '../lib/api.js';

export function ShortenForm() {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCopied(false);

    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setError('Masukkan URL yang ingin dipersingkat.');
      return;
    }

    setLoading(true);
    try {
      const result = await shortenUrl(trimmedUrl, customCode.trim());
      setShortUrl(result.shortUrl);
    } catch (err) {
      setShortUrl(null);
      setError(err instanceof Error ? err.message : 'Gagal membuat short link.');
    } finally {
      setLoading(false);
    }
  }

  const displayUrl = shortUrl?.replace(/^https?:\/\//, '') ?? null;

  async function handleCopy() {
    if (!shortUrl) return;
    // Copy the full URL (with protocol) so pasted links are recognized as
    // clickable by chat apps like WhatsApp; only the on-page display hides it.
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div id="shorten" className="w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="card-shadow-lg rounded-2xl border border-border-soft bg-surface p-2.5 transition focus-within:border-brand/40"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-bg px-4 focus-within:ring-2 focus-within:ring-brand/20">
            <Link className="h-4.5 w-4.5 shrink-0 text-ink-soft/60" strokeWidth={2.25} />
            <input
              type="url"
              inputMode="url"
              required
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="Tempel URL panjang di sini (https://...)"
              className="focus-ring w-full bg-transparent py-3 text-base text-ink placeholder:text-ink-soft/70"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold text-white transition hover:bg-brand-dark hover:shadow-lg hover:shadow-brand/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Persingkat
          </button>
        </div>

        <div className="mt-2 px-1">
          <button
            type="button"
            onClick={() => setShowCustom((prev) => !prev)}
            className="flex items-center gap-1.5 text-sm text-ink-soft transition hover:text-brand"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Alias custom (opsional)
          </button>
          {showCustom ? (
            <input
              type="text"
              value={customCode}
              onChange={(event) => setCustomCode(event.target.value)}
              placeholder="nama-link-saya"
              pattern="[a-zA-Z0-9_-]{3,32}"
              className="focus-ring mt-2 w-full max-w-xs rounded-lg border border-border-soft bg-bg px-3 py-2 text-sm text-ink placeholder:text-ink-soft/70"
            />
          ) : null}
        </div>
      </form>

      {error ? (
        <p className="animate-fade-in-up mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      {shortUrl ? (
        <div className="card-shadow animate-fade-in-up mt-3 flex flex-col gap-3 rounded-2xl border border-brand/15 bg-gradient-to-br from-brand-light to-accent-light p-4 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate text-base font-semibold text-brand hover:underline"
          >
            {displayUrl}
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 rounded-xl border border-brand/30 bg-white px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white active:scale-[0.98]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Tersalin!' : 'Salin'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
