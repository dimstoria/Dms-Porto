import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {EyebrowPill} from './components/EyebrowPill.js';
import {FaqSection} from './components/FaqSection.js';
import {Footer} from './components/Footer.js';
import {Header} from './components/Header.js';
import {HowItWorks} from './components/HowItWorks.js';
import {LinkHistory} from './components/LinkHistory.js';
import {ShortenForm, type PrefillAliasRequest} from './components/ShortenForm.js';
import {UseCases} from './components/UseCases.js';
import {
  loadHistory,
  removeHistoryItem,
  saveHistory,
  updateHistoryClicks,
  upsertHistoryItem,
  type HistoryItem,
} from './lib/history.js';
import {formatDisplayShortUrl, getCurrentOrigin} from './lib/links.js';

const HIGHLIGHTS = [
  {value: '5 karakter', label: 'kode acak instan'},
  {value: '3–32', label: 'karakter alias bebas'},
  {value: 'PNG', label: 'unduh QR siap cetak'},
  {value: 'Rp0', label: 'gratis tanpa login'},
] as const;

function motionDelay(delayMs: number): CSSProperties {
  return {'--stagger-delay': `${delayMs}ms`} as CSSProperties;
}

function revealDelay(delayMs: number): CSSProperties {
  return {'--reveal-delay': `${delayMs}ms`} as CSSProperties;
}

function App() {
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());
  const [prefillAlias, setPrefillAlias] = useState<PrefillAliasRequest | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      document
        .querySelectorAll('[data-rks-reveal]')
        .forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observed = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      {threshold: 0.12, rootMargin: '0px 0px -8% 0px'},
    );

    function scan() {
      document.querySelectorAll<HTMLElement>('[data-rks-reveal]:not(.is-visible)').forEach((element) => {
        if (observed.has(element)) return;
        observed.add(element);
        observer.observe(element);
      });
    }

    scan();
    const mutation = new MutationObserver(scan);
    mutation.observe(document.body, {childList: true, subtree: true});

    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, []);

  function showToast(message: string) {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }

  function handleLinkCreated(item: HistoryItem) {
    setHistory((prev) => upsertHistoryItem(prev, item));
  }

  function handleRemoveHistory(code: string) {
    setHistory((prev) => removeHistoryItem(prev, code));
  }

  function handleClearHistory() {
    setHistory([]);
    showToast('Riwayat lokal dibersihkan.');
  }

  function handleClicksUpdated(code: string, clicks: number) {
    setHistory((prev) => updateHistoryClicks(prev, code, clicks));
  }

  function handleSelectAlias(alias: string) {
    setPrefillAlias({value: alias, nonce: Date.now()});
    const displayOrigin = formatDisplayShortUrl(getCurrentOrigin());
    showToast(`Alias ${displayOrigin}/${alias} siap dicoba — tempel URL tujuanmu.`);
    const heroEl = document.getElementById('shorten');
    heroEl?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#050811] text-[#f8fafc]">
      <Header />

      <main className="flex-1">
        {/* HERO SECTION — Obsidian Horizon */}
        <section id="shorten" className="horizon-wrapper relative scroll-mt-16 pt-16 pb-8 sm:pt-24">
          <div className="horizon-glow-outer rks-horizon-glow" aria-hidden="true" />
          <div className="horizon-core-beam" aria-hidden="true" />
          <div className="horizon-arc-shadow" aria-hidden="true" />

          <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
            <div className="rks-hero-stagger" style={motionDelay(0)}>
              <EyebrowPill label="rks.biz.id · Pemendek Tautan & QR" className="mb-6" />
            </div>

            <h1
              className="rks-hero-stagger font-display mx-auto max-w-2xl text-4xl font-medium tracking-[-0.02em] text-white sm:text-6xl sm:leading-[1.08]"
              style={motionDelay(70)}
            >
              Tautan panjang.
              <br />
              <span className="text-white">Jadi </span>
              <span className="text-[#93c5fd] italic">ringkas.</span>
            </h1>

            <p
              className="rks-hero-stagger mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-300/85 sm:text-base"
              style={motionDelay(140)}
            >
              Tempel alamat web apa saja untuk membuat link rks.biz.id beserta kode QR siap unduh,
              gratis dan tanpa perlu daftar akun.
            </p>

            <div className="rks-hero-stagger" style={motionDelay(210)}>
              <ShortenForm
                onLinkCreated={handleLinkCreated}
                onClicksUpdated={handleClicksUpdated}
                prefillAlias={prefillAlias}
                onNotify={showToast}
              />
            </div>

            {/* Space for luminous horizon ridge */}
            <div className="h-14 sm:h-20" aria-hidden="true" />

            {/* Micro Metadata Strip below Glow */}
            <div
              className="rks-hero-stagger flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-medium tracking-[0.22em] text-slate-400/90 uppercase"
              style={motionDelay(280)}
            >
              <span>Link Pendek</span>
              <span aria-hidden="true" className="text-sky-300/60">
                •
              </span>
              <span>Kode QR</span>
              <span aria-hidden="true" className="text-sky-300/60">
                •
              </span>
              <span>Tanpa Login</span>
            </div>
          </div>

          {/* Bottom Hero Sub-bar */}
          <div
            className="rks-hero-stagger relative z-10 mx-auto mt-10 max-w-6xl border-t border-white/[0.06] px-5 pt-4 sm:px-8"
            style={motionDelay(340)}
          >
            <div className="flex flex-col items-center justify-between gap-3 text-[11px] text-slate-500 sm:flex-row">
              <span>Dari tautan panjang jadi alamat singkat yang siap dibagikan.</span>
              <div className="flex items-center gap-5">
                <a href="#cara-kerja" className="transition hover:text-slate-200">
                  Cara Kerja
                </a>
                <a href="#contoh-pakai" className="transition hover:text-slate-200">
                  Contoh Pakai
                </a>
                <a href="#faq" className="transition hover:text-slate-200">
                  FAQ
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* METRICS BAR */}
        <section
          aria-label="Ringkasan fitur"
          data-rks-reveal
          style={revealDelay(60)}
          className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-20"
        >
          <dl className="grid grid-cols-2 gap-y-10 md:grid-cols-4 md:divide-x md:divide-white/[0.08]">
            {HIGHLIGHTS.map((item) => (
              <div key={item.value} className="px-4 text-left sm:px-8">
                <dt className="font-display text-3xl font-light tracking-tight text-white sm:text-4xl">
                  {item.value}
                </dt>
                <dd className="mt-2 text-xs text-slate-500">{item.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <LinkHistory
          items={history}
          onRemove={handleRemoveHistory}
          onClear={handleClearHistory}
          onClicksUpdated={handleClicksUpdated}
          onNotify={showToast}
        />

        <HowItWorks />
        <UseCases onSelectAlias={handleSelectAlias} />
        <FaqSection />
      </main>

      <Footer />

      {/* TOAST NOTIFICATION */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed top-5 right-5 z-50 rounded-xl border border-sky-400/30 bg-[#0d1526]/95 px-4 py-2.5 text-xs text-sky-100 shadow-xl backdrop-blur-md transition duration-300 ${
          toastMessage ? 'translate-y-0 opacity-100' : 'translate-y-[-16px] opacity-0'
        }`}
      >
        {toastMessage ?? ''}
      </div>
    </div>
  );
}

export default App;
