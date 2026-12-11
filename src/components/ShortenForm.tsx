import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import {fetchLinkStats, shortenUrl} from '../lib/api.js';
import type {HistoryItem} from '../lib/history.js';
import {
  formatDisplayShortUrl,
  formatFullShortUrl,
  validateShortenInput,
} from '../lib/links.js';
import {downloadQrPng, generateQrDataUrl} from '../lib/qr.js';

export interface PrefillAliasRequest {
  value: string;
  nonce: number;
}

interface ShortenFormProps {
  onLinkCreated: (item: HistoryItem) => void;
  onClicksUpdated?: (code: string, clicks: number) => void;
  prefillAlias?: PrefillAliasRequest | null;
}

interface CreatedLink {
  code: string;
  originalUrl: string;
  clicks: number | null;
}

export function ShortenForm({
  onLinkCreated,
  onClicksUpdated,
  prefillAlias,
}: ShortenFormProps) {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatedLink | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [refreshingStats, setRefreshingStats] = useState(false);
  const [downloadingQr, setDownloadingQr] = useState(false);
  const urlInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!prefillAlias) return;
    setShowCustom(true);
    setCustomCode(prefillAlias.value);
    setError(null);
    window.setTimeout(() => {
      urlInputRef.current?.focus();
    }, 260);
  }, [prefillAlias]);

  useEffect(() => {
    if (!result) {
      setQrDataUrl(null);
      return;
    }

    let cancelled = false;
    void generateQrDataUrl(result.code)
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [result?.code]);

  async function refreshStats(code: string) {
    setRefreshingStats(true);
    try {
      const stats = await fetchLinkStats(code);
      if (stats) {
        setResult((prev) => (prev && prev.code === code ? {...prev, clicks: stats.clicks} : prev));
        onClicksUpdated?.(code, stats.clicks);
      }
    } finally {
      setRefreshingStats(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCopied(false);

    const aliasInput = showCustom ? customCode.trim() : '';
    const validationError = validateShortenInput(url, aliasInput);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const created = await shortenUrl(url.trim(), aliasInput || undefined);
      const nextResult: CreatedLink = {
        code: created.code,
        originalUrl: created.originalUrl,
        clicks: 0,
      };
      setResult(nextResult);
      onLinkCreated({
        code: created.code,
        originalUrl: created.originalUrl,
        createdAt: new Date().toISOString(),
        clicks: 0,
      });
      void refreshStats(created.code);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Belum berhasil membuat link karena kendala koneksi atau server. Silakan coba lagi.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    const textToCopy = formatDisplayShortUrl(result.code);
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  }

  async function handleDownloadQr() {
    if (!result || downloadingQr) return;
    setDownloadingQr(true);
    try {
      await downloadQrPng(result.code);
    } finally {
      setDownloadingQr(false);
    }
  }

  const displayShortUrl = result ? formatDisplayShortUrl(result.code) : '';
  const fullShortUrl = result ? formatFullShortUrl(result.code) : '';

  return (
    <div className="mx-auto mt-8 w-full max-w-2xl text-left">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-white/14 bg-surface/90 p-3.5 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.92)] backdrop-blur-xl sm:p-4"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
          <div className="flex-1">
            <label htmlFor="url-input" className="sr-only">
              Alamat URL panjang
            </label>
            <input
              ref={urlInputRef}
              id="url-input"
              type="url"
              inputMode="url"
              autoComplete="off"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="Tempel tautan panjang di sini, misalnya https://docs.google.com/..."
              className="w-full rounded-xl border border-white/10 bg-bg/90 px-4 py-3 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent-strong sm:text-base"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#060913] transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            <span>{loading ? 'Memproses...' : 'Ringkas Link'}</span>
            {!loading ? <ArrowUpRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>

        <div className="mt-3 px-1">
          <button
            type="button"
            aria-expanded={showCustom}
            aria-controls="custom-alias-panel"
            onClick={() => setShowCustom((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showCustom ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
            Pakai nama alias sendiri (opsional)
          </button>

          {showCustom ? (
            <div id="custom-alias-panel" className="mt-3">
              <div className="flex max-w-md items-stretch overflow-hidden rounded-xl border border-white/12 bg-bg/90 focus-within:border-accent-strong">
                <span className="flex shrink-0 items-center border-r border-white/10 bg-white/[0.04] px-3 font-mono text-xs text-accent select-none sm:text-sm">
                  rks.biz.id/
                </span>
                <label htmlFor="alias-input" className="sr-only">
                  Nama alias custom
                </label>
                <input
                  id="alias-input"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={customCode}
                  onChange={(event) => setCustomCode(event.target.value)}
                  placeholder="jadwal-acara"
                  aria-describedby="alias-helper"
                  className="w-full bg-transparent px-3 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted focus:outline-none sm:text-sm"
                />
              </div>
              <p id="alias-helper" className="mt-2 text-xs leading-relaxed text-ink-soft">
                Gunakan 3 sampai 32 karakter: huruf, angka, tanda hubung (-), atau garis bawah (_).
                Kosongkan bila ingin kode acak 5 karakter.
              </p>
            </div>
          ) : null}
        </div>
      </form>

      {error ? (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-error-border bg-error-bg px-4 py-3 text-sm font-medium text-error backdrop-blur-md"
        >
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="mt-4 grid grid-cols-1 items-center gap-5 rounded-2xl border border-white/14 bg-surface/95 p-5 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase tracking-wider text-success">
              Link siap dipakai
            </p>
            <a
              href={fullShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 block truncate font-mono text-xl font-semibold text-ink underline decoration-white/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent sm:text-2xl"
            >
              {displayShortUrl}
            </a>
            <p className="mt-1.5 truncate text-xs text-ink-soft sm:text-sm" title={result.originalUrl}>
              Tujuan: {result.originalUrl}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                aria-label={`Salin ${displayShortUrl}`}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-accent sm:text-sm"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span aria-live="polite">{copied ? 'Tersalin' : 'Salin'}</span>
              </button>

              <a
                href={fullShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.04] px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-white/25 hover:bg-white/[0.08] sm:text-sm"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Buka
              </a>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs tabular-nums text-ink-soft">
                <span>
                  {result.clicks !== null ? `${result.clicks} klik` : 'Statistik tidak tersedia'}
                </span>
                <button
                  type="button"
                  onClick={() => void refreshStats(result.code)}
                  disabled={refreshingStats}
                  aria-label={`Muat ulang jumlah klik untuk ${displayShortUrl}`}
                  className="inline-flex cursor-pointer items-center text-ink-soft transition-colors hover:text-ink disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${refreshingStats ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-row items-center gap-4 sm:flex-col sm:items-center sm:gap-2.5">
            <div className="flex h-[128px] w-[128px] shrink-0 items-center justify-center rounded-lg bg-white p-2 shadow-sm">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Kode QR untuk ${displayShortUrl}`}
                  width={112}
                  height={112}
                  className="h-[112px] w-[112px]"
                />
              ) : (
                <span className="font-mono text-xs text-slate-600">Memuat QR...</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleDownloadQr()}
              disabled={downloadingQr}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/14 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-white/25 hover:bg-white/[0.1] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Unduh QR
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
