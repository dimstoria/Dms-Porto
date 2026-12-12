import {
  ArrowRight,
  Check,
  Clipboard,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent, type PointerEvent} from 'react';
import {fetchLinkStats, shortenUrl} from '../lib/api.js';
import type {HistoryItem} from '../lib/history.js';
import {
  copyDisplayShortUrl,
  copyFullShortUrl,
  formatDisplayShortUrl,
  formatFullShortUrl,
  getCurrentOrigin,
  isValidClientAlias,
  isValidClientUrl,
  resolveShortUrl,
  validateShortenInput,
} from '../lib/links.js';
import {downloadQrPng, generateQrDataUrl} from '../lib/qr.js';
import {
  loadQrPreferences,
  QR_DOWNLOAD_SIZES,
  QR_PRESETS,
  saveQrPreferences,
  type QrPreferences,
} from '../lib/qr-prefs.js';

export interface PrefillAliasRequest {
  value: string;
  nonce: number;
}

interface ShortenFormProps {
  onLinkCreated: (item: HistoryItem) => void;
  onClicksUpdated?: (code: string, clicks: number) => void;
  prefillAlias?: PrefillAliasRequest | null;
  onNotify?: (message: string) => void;
}

interface CreatedLink {
  code: string;
  originalUrl: string;
  shortUrl: string;
  clicks: number | null;
}

export function ShortenForm({
  onLinkCreated,
  onClicksUpdated,
  prefillAlias,
  onNotify,
}: ShortenFormProps) {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatedLink | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [refreshingStats, setRefreshingStats] = useState(false);
  const [downloadingQr, setDownloadingQr] = useState(false);
  const [qrPrefs, setQrPrefs] = useState<QrPreferences>(() => loadQrPreferences());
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
    saveQrPreferences(qrPrefs);
  }, [qrPrefs]);

  useEffect(() => {
    if (!result) {
      setQrDataUrl(null);
      return;
    }

    let cancelled = false;
    void generateQrDataUrl(resolveShortUrl(result.code, result.shortUrl), 224, qrPrefs)
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [result?.code, result?.shortUrl, qrPrefs.preset, qrPrefs.transparent, qrPrefs.withLogo]);

  const detectedDomain = (() => {
    const trimmed = url.trim();
    if (!isValidClientUrl(trimmed)) return null;
    try {
      return new URL(trimmed).hostname.replace(/^www\./i, '');
    } catch {
      return null;
    }
  })();

  const aliasValue = customCode.trim();
  const aliasIsValid = aliasValue.length > 0 && isValidClientAlias(aliasValue);
  const displayOrigin = formatDisplayShortUrl(getCurrentOrigin());

  function handlePillPointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }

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

  async function handlePasteFromClipboard() {
    if (!navigator.clipboard?.readText) {
      urlInputRef.current?.focus();
      onNotify?.('Papan klip tidak tersedia. Tempel manual di kolom tautan.');
      return;
    }

    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setUrl(text.trim());
        setError(null);
        urlInputRef.current?.focus();
        onNotify?.('Tautan ditempel dari papan klip.');
      } else {
        urlInputRef.current?.focus();
      }
    } catch {
      urlInputRef.current?.focus();
      onNotify?.('Izin papan klip tidak tersedia. Tempel manual di kolom tautan.');
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCopied(false);
    setCopiedFull(false);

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
        shortUrl: created.shortUrl,
        clicks: 0,
      };
      setResult(nextResult);
      onLinkCreated({
        code: created.code,
        originalUrl: created.originalUrl,
        shortUrl: created.shortUrl,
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
    try {
      const textToCopy = await copyDisplayShortUrl(
        resolveShortUrl(result.code, result.shortUrl),
        navigator.clipboard,
      );
      setCopied(true);
      onNotify?.(`Tersalin: ${textToCopy}`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Tidak bisa menyalin otomatis. Pilih teks tautan lalu salin manual.');
    }
  }

  async function handleCopyFull() {
    if (!result) return;
    try {
      const textToCopy = await copyFullShortUrl(
        resolveShortUrl(result.code, result.shortUrl),
        navigator.clipboard,
      );
      setCopiedFull(true);
      onNotify?.(`Tersalin: ${textToCopy}`);
      window.setTimeout(() => setCopiedFull(false), 2000);
    } catch {
      onNotify?.('Tidak bisa menyalin otomatis. Pilih teks tautan lalu salin manual.');
    }
  }

  async function handleDownloadQr() {
    if (!result || downloadingQr) return;
    setDownloadingQr(true);
    try {
      const fullUrl = formatFullShortUrl(resolveShortUrl(result.code, result.shortUrl));
      await downloadQrPng(fullUrl, result.code, qrPrefs);
      onNotify?.(`Mengunduh qr-rks-${result.code}.png`);
    } catch {
      onNotify?.('QR belum berhasil diunduh. Coba lagi.');
    } finally {
      setDownloadingQr(false);
    }
  }

  const resolvedShortUrl = result ? resolveShortUrl(result.code, result.shortUrl) : '';
  const displayShortUrl = resolvedShortUrl ? formatDisplayShortUrl(resolvedShortUrl) : '';
  const fullShortUrl = resolvedShortUrl ? formatFullShortUrl(resolvedShortUrl) : '';

  return (
    <div className="mx-auto mt-8 w-full max-w-xl text-left">
      <form onSubmit={handleSubmit} noValidate>
        <div
          className="rks-pill-wrap flex items-center gap-2 p-1.5 pl-3.5 sm:pl-4"
          onPointerMove={handlePillPointerMove}
        >
          <div
            className={`flex shrink-0 items-center justify-center transition-colors ${
              detectedDomain ? 'text-emerald-300' : 'text-slate-400'
            }`}
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
          </div>

          {detectedDomain ? (
            <span
              aria-hidden="true"
              className="hidden max-w-[130px] shrink-0 items-center gap-1.5 truncate rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-200 sm:inline-flex"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
              <span className="truncate">{detectedDomain}</span>
            </span>
          ) : null}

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
            placeholder="Tempel tautan panjang di sini..."
            className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm text-white placeholder:text-slate-400/80 focus:outline-none"
          />

          {!url.trim() ? (
            <button
              type="button"
              onClick={() => void handlePasteFromClipboard()}
              aria-label="Tempel tautan dari papan klip"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-sky-300/40 hover:bg-white/[0.12] hover:text-white"
            >
              <Clipboard className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Tempel</span>
            </button>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className={`btn-white-pill rks-shimmer-btn inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 px-4 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-70 sm:px-5 ${
              loading ? 'is-loading' : ''
            }`}
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
            <span>{loading ? 'Memproses' : 'Ringkas'}</span>
            {!loading ? <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /> : null}
          </button>
        </div>

        <div className="mt-3.5 flex flex-col items-center">
          <button
            type="button"
            aria-expanded={showCustom}
            aria-controls="custom-alias-panel"
            onClick={() => setShowCustom((prev) => !prev)}
            className="rks-glass-chip rks-chip-button inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs text-slate-200"
          >
            {showCustom ? (
              <Minus className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Plus className="h-3 w-3" aria-hidden="true" />
            )}
            <span>Pakai nama alias sendiri</span>
          </button>

          <div
            id="custom-alias-panel"
            className={`rks-collapse w-full ${showCustom ? 'is-open' : ''}`}
            aria-hidden={!showCustom}
            inert={!showCustom}
          >
            <div className="rks-collapse-inner">
              <div className="mx-auto mt-2.5 w-full max-w-sm">
                <div className="rks-glass-chip rounded-2xl p-2">
                  <div className="rks-alias-shell flex items-center overflow-hidden rounded-full border border-white/10 bg-[#050811]/80 pr-3">
                    <span className="flex shrink-0 items-center border-r border-white/10 px-3.5 py-2 text-[11px] text-slate-400 select-none">
                      {displayOrigin}/
                    </span>
                    <label htmlFor="alias-input" className="sr-only">
                      Nama alias custom
                    </label>
                    <input
                      id="alias-input"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={32}
                      value={customCode}
                      onChange={(event) => setCustomCode(event.target.value)}
                      placeholder="promo-kamu"
                      aria-describedby="alias-helper"
                      className="w-full min-w-0 bg-transparent px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
                    />
                    {aliasValue ? (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 text-[10px] font-medium ${
                          aliasIsValid ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            aliasIsValid ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span>{aliasIsValid ? 'format ok' : 'cek format'}</span>
                      </span>
                    ) : null}
                  </div>
                  <p
                    id="alias-helper"
                    className="mt-2 px-1 text-center text-[10px] leading-relaxed text-slate-300"
                  >
                    3-32 karakter: huruf, angka, tanda hubung (-), atau garis bawah (_). Kosongkan
                    untuk kode acak 5 karakter.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>

      {error ? (
        <p role="alert" className="mt-2.5 text-center text-xs font-medium text-rose-300">
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="rks-result-card rks-result-enter mt-5 rounded-2xl p-4 text-left sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-medium tracking-[0.16em] text-sky-300 uppercase">
                  Tautan Siap Bagikan
                </span>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tabular-nums text-slate-400">
                  <span>
                    {result.clicks !== null ? `${result.clicks} klik` : 'Statistik tidak tersedia'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void refreshStats(result.code)}
                    disabled={refreshingStats}
                    aria-label={`Muat ulang jumlah klik untuk ${displayShortUrl}`}
                    className="inline-flex cursor-pointer items-center text-slate-400 transition-colors hover:text-white disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${refreshingStats ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
              <a
                href={fullShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block truncate font-mono text-base font-semibold text-white underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#93c5fd] hover:decoration-[#93c5fd] sm:text-lg"
              >
                {displayShortUrl}
              </a>
              <p
                className="mt-1 truncate text-[11px] text-slate-400"
                title={result.originalUrl}
              >
                Tujuan: {result.originalUrl}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={`Salin ${displayShortUrl}`}
                  className="btn-white-pill inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 text-xs"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span aria-live="polite">{copied ? 'Tersalin' : 'Salin Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyFull()}
                  aria-label={`Salin link lengkap ${displayShortUrl}`}
                  title="Salin link lengkap dengan https://"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:border-white/25 hover:text-white"
                >
                  {copiedFull ? (
                    <Check className="h-3 w-3 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span aria-live="polite">{copiedFull ? 'Tersalin' : 'Salin lengkap'}</span>
                </button>

                <a
                  href={fullShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs text-slate-200 transition hover:border-sky-300/40 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Buka
                </a>

                <button
                  type="button"
                  onClick={() => void handleDownloadQr()}
                  disabled={downloadingQr}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs text-slate-200 transition hover:border-sky-300/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {downloadingQr ? 'Menyiapkan...' : `Unduh QR PNG (${qrPrefs.size}px)`}
                </button>
              </div>
            </div>

            <div className="shrink-0 self-center">
              <div
                className="flex h-24 w-24 items-center justify-center rounded-xl bg-white p-2 shadow-sm sm:h-[112px] sm:w-[112px]"
                style={
                  qrPrefs.transparent
                    ? {
                        backgroundColor: '#FFFFFF',
                        backgroundImage:
                          'conic-gradient(#dbe4ef 25%, #FFFFFF 0 50%, #dbe4ef 0 75%, #FFFFFF 0)',
                        backgroundSize: '16px 16px',
                      }
                    : undefined
                }
              >
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`Kode QR untuk ${displayShortUrl}`}
                    width={96}
                    height={96}
                    className="h-20 w-20 sm:h-24 sm:w-24"
                  />
                ) : (
                  <span className="font-mono text-[10px] text-slate-500">Memuat QR...</span>
                )}
              </div>
              {qrPrefs.transparent ? (
                <p className="mt-1.5 text-center text-[10px] text-slate-400">
                  Pratinjau latar transparan
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-white/[0.08] pt-3.5">
            <fieldset className="flex flex-wrap items-center gap-2">
              <legend className="float-left mr-2 text-[11px] font-medium text-slate-300">
                Warna QR
              </legend>
              {QR_PRESETS.map((preset) => {
                const selected = qrPrefs.preset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Warna ${preset.name}`}
                    title={preset.name}
                    onClick={() => setQrPrefs((prev) => ({...prev, preset: preset.id}))}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] transition ${
                      selected
                        ? 'border-sky-300/60 bg-sky-400/15 text-sky-100'
                        : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-3.5 w-3.5 rounded-full border border-white/40"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${preset.dark} 50%, ${preset.light} 50%)`,
                      }}
                    />
                    {preset.name}
                  </button>
                );
              })}
            </fieldset>

            <button
              type="button"
              aria-pressed={qrPrefs.transparent}
              aria-label="Latar transparan"
              onClick={() =>
                setQrPrefs((prev) => ({...prev, transparent: !prev.transparent}))
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition ${
                qrPrefs.transparent
                  ? 'border-sky-300/60 bg-sky-400/15 text-sky-100'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
              }`}
            >
              Latar transparan
            </button>

            <button
              type="button"
              aria-pressed={qrPrefs.withLogo}
              aria-label="Logo tengah"
              onClick={() => setQrPrefs((prev) => ({...prev, withLogo: !prev.withLogo}))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition ${
                qrPrefs.withLogo
                  ? 'border-sky-300/60 bg-sky-400/15 text-sky-100'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
              }`}
            >
              Logo tengah
            </button>

            <fieldset className="flex flex-wrap items-center gap-1.5">
              <legend className="float-left mr-2 text-[11px] font-medium text-slate-300">
                Ukuran unduh
              </legend>
              {QR_DOWNLOAD_SIZES.map((size) => {
                const selected = qrPrefs.size === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Ukuran unduh ${size} piksel`}
                    onClick={() => setQrPrefs((prev) => ({...prev, size}))}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                      selected
                        ? 'border-sky-300/60 bg-sky-400/15 text-sky-100'
                        : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {size}px
                  </button>
                );
              })}
            </fieldset>
          </div>
        </div>
      ) : null}
    </div>
  );
}
