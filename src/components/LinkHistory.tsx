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
  const [confirmClear, setConfirmClear] = useState(false);
  const [expandedCodes, setExpandedCodes] = useState<Record<string, boolean>>({});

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

  function toggleExpanded(code: string) {
    setExpandedCodes((prev) => ({...prev, [code]: !prev[code]}));
  }

  return (
    <section
      aria-labelledby="riwayat-heading"
      className="border-t border-zinc-200 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2
              id="riwayat-heading"
              className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl"
            >
              Riwayat di Perangkat Ini
            </h2>
            <span className="font-mono text-sm text-zinc-600">({items.length})</span>
          </div>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
            >
              Bersihkan Riwayat
            </button>
          ) : (
            <div
              role="region"
              aria-label="Konfirmasi bersihkan riwayat"
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2"
            >
              <span className="text-sm font-medium text-rose-900">
                Hapus semua {items.length} riwayat di perangkat ini?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  onClear();
                }}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-rose-700 px-4 text-sm font-semibold text-white transition hover:bg-rose-800"
              >
                Ya, bersihkan
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100"
              >
                Batal
              </button>
            </div>
          )}
        </div>

        <ul className="mt-5 divide-y divide-zinc-200 overflow-hidden rounded-[18px] border border-zinc-200 bg-white">
          {items.map((item) => {
            const fullUrl = formatFullShortUrl(resolveShortUrl(item.code, item.shortUrl));
            const displayUrl = formatDisplayShortUrl(fullUrl);
            const isCopied = copiedCode === item.code;
            const isCopiedFull = copiedFullCode === item.code;
            const isRefreshing = refreshingCode === item.code;
            const isExpanded = Boolean(expandedCodes[item.code]);
            const isLongUrl = item.originalUrl.length > 72;
            const timeLabel = formatRelativeTimeId(item.createdAt);

            return (
              <li
                key={item.code}
                className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a
                      href={fullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-base font-semibold text-zinc-950 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-600 hover:decoration-zinc-600"
                    >
                      {displayUrl}
                    </a>
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm tabular-nums text-zinc-600">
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
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-sm leading-relaxed text-zinc-600 break-all ${
                      isExpanded ? '' : 'line-clamp-2'
                    }`}
                  >
                    {item.originalUrl}
                  </p>
                  {isLongUrl ? (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(item.code)}
                      className="mt-1 inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-zinc-800 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-950"
                    >
                      {isExpanded ? 'Ringkas tujuan' : 'Lihat tujuan lengkap'}
                    </button>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    aria-label={`Salin ${displayUrl}`}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4 text-emerald-800" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{isCopied ? 'Tersalin' : 'Salin'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyFull(item)}
                    aria-label={`Salin link lengkap ${displayUrl}`}
                    title="Salin link lengkap dengan https://"
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    {isCopiedFull ? (
                      <Check className="h-4 w-4 text-emerald-800" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{isCopiedFull ? 'Tersalin' : 'Lengkap'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDownloadQr(item)}
                    aria-label={`Unduh QR ${displayUrl}`}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Unduh QR
                  </button>

                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Buka
                  </a>

                  <button
                    type="button"
                    onClick={() => onRemove(item.code)}
                    aria-label={`Hapus ${displayUrl} dari riwayat perangkat ini`}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Hapus
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-4 text-sm leading-relaxed text-zinc-600">
          Riwayat ini hanya tersimpan di browser perangkat Anda dan tidak terhubung ke akun mana
          pun. Menghapus daftar di sini hanya membersihkan tampilan layar Anda, sedangkan link
          pendeknya tetap aktif.
        </p>
      </div>
    </section>
  );
}
