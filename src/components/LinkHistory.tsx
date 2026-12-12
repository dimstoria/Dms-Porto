import {Check, Copy, Download, ExternalLink, RefreshCw, Trash2} from 'lucide-react';
import {useState} from 'react';
import {fetchLinkStats} from '../lib/api.js';
import type {HistoryItem} from '../lib/history.js';
import {
  copyDisplayShortUrl,
  copyFullShortUrl,
  formatDisplayShortUrl,
  formatFullShortUrl,
  formatRelativeTimeId,
  resolveShortUrl,
} from '../lib/links.js';
import {downloadQrPng} from '../lib/qr.js';
import {loadQrPreferences} from '../lib/qr-prefs.js';

interface LinkHistoryProps {
  items: HistoryItem[];
  onRemove: (code: string) => void;
  onClear: () => void;
  onClicksUpdated: (code: string, clicks: number) => void;
  onNotify?: (message: string) => void;
}

export function LinkHistory({
  items,
  onRemove,
  onClear,
  onClicksUpdated,
  onNotify,
}: LinkHistoryProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedFullCode, setCopiedFullCode] = useState<string | null>(null);
  const [refreshingCode, setRefreshingCode] = useState<string | null>(null);

  if (items.length === 0) return null;

  async function handleCopy(item: HistoryItem) {
    try {
      const textToCopy = await copyDisplayShortUrl(
        resolveShortUrl(item.code, item.shortUrl),
        navigator.clipboard,
      );
      setCopiedCode(item.code);
      onNotify?.(`Tersalin: ${textToCopy}`);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === item.code ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard permission errors.
    }
  }

  async function handleCopyFull(item: HistoryItem) {
    try {
      const textToCopy = await copyFullShortUrl(
        resolveShortUrl(item.code, item.shortUrl),
        navigator.clipboard,
      );
      setCopiedFullCode(item.code);
      onNotify?.(`Tersalin: ${textToCopy}`);
      window.setTimeout(() => {
        setCopiedFullCode((prev) => (prev === item.code ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard permission errors.
    }
  }

  async function handleDownloadQr(item: HistoryItem) {
    const fullUrl = formatFullShortUrl(resolveShortUrl(item.code, item.shortUrl));
    try {
      await downloadQrPng(fullUrl, item.code, loadQrPreferences());
      onNotify?.(`Mengunduh qr-rks-${item.code}.png`);
    } catch {
      onNotify?.('QR belum berhasil diunduh. Coba lagi.');
    }
  }

  async function handleRefreshStats(code: string) {
    setRefreshingCode(code);
    try {
      const stats = await fetchLinkStats(code);
      if (stats) {
        onClicksUpdated(code, stats.clicks);
      }
    } finally {
      setRefreshingCode((prev) => (prev === code ? null : prev));
    }
  }

  return (
    <section
      aria-labelledby="riwayat-heading"
      className="border-t border-white/[0.06] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2
              id="riwayat-heading"
              className="font-display text-xl font-medium tracking-tight text-white sm:text-2xl"
            >
              Riwayat di Perangkat Ini
            </h2>
            <span className="font-mono text-xs text-[#93c5fd]">({items.length})</span>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer text-xs font-medium text-slate-400 underline decoration-white/20 underline-offset-4 transition-colors hover:text-error hover:decoration-error"
          >
            Bersihkan Riwayat
          </button>
        </div>

        <ul className="mt-5 divide-y divide-white/[0.08] overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#0c111e]">
          {items.map((item) => {
            const fullUrl = formatFullShortUrl(resolveShortUrl(item.code, item.shortUrl));
            const displayUrl = formatDisplayShortUrl(fullUrl);
            const isCopied = copiedCode === item.code;
            const isCopiedFull = copiedFullCode === item.code;
            const isRefreshing = refreshingCode === item.code;
            const timeLabel = formatRelativeTimeId(item.createdAt);

            return (
              <li
                key={item.code}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <a
                      href={fullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-sm font-medium text-white underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#93c5fd] hover:decoration-[#93c5fd]"
                    >
                      {displayUrl}
                    </a>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-400">
                      {timeLabel ? <span>{timeLabel}</span> : null}
                      {timeLabel ? <span aria-hidden="true">&middot;</span> : null}
                      <span>
                        {typeof item.clicks === 'number' ? `${item.clicks} klik` : '— klik'}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleRefreshStats(item.code)}
                        disabled={isRefreshing}
                        aria-label={`Muat ulang jumlah klik ${displayUrl}`}
                        className="inline-flex cursor-pointer items-center text-slate-400 transition-colors hover:text-white disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-400" title={item.originalUrl}>
                    {item.originalUrl}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    aria-label={`Salin ${displayUrl}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-300/30 hover:bg-white/[0.08] hover:text-white"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{isCopied ? 'Tersalin' : 'Salin'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyFull(item)}
                    aria-label={`Salin link lengkap ${displayUrl}`}
                    title="Salin link lengkap dengan https://"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-slate-400 transition-colors hover:border-sky-300/30 hover:bg-white/[0.08] hover:text-white"
                  >
                    {isCopiedFull ? (
                      <Check className="h-3 w-3 text-success" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{isCopiedFull ? 'Tersalin' : 'Lengkap'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDownloadQr(item)}
                    aria-label={`Unduh QR ${displayUrl}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-300/30 hover:bg-white/[0.08] hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Unduh QR
                  </button>

                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-300/30 hover:bg-white/[0.08] hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Buka
                  </a>

                  <button
                    type="button"
                    onClick={() => onRemove(item.code)}
                    aria-label={`Hapus ${displayUrl} dari riwayat perangkat ini`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-error-border hover:bg-error-bg hover:text-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Riwayat ini hanya tersimpan di browser perangkat Anda dan tidak terhubung ke akun mana
          pun. Menghapus daftar di sini hanya membersihkan tampilan layar Anda, sedangkan link
          pendeknya tetap aktif.
        </p>
      </div>
    </section>
  );
}
