import {useEffect, useState} from 'react';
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

const HIGHLIGHTS = [
  {value: '5 kar', label: 'kode acak instan'},
  {value: '3–32', label: 'karakter alias bebas'},
  {value: 'PNG', label: 'unduh QR siap cetak'},
  {value: 'Rp0', label: 'gratis tanpa login'},
] as const;

function App() {
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());
  const [prefillAlias, setPrefillAlias] = useState<PrefillAliasRequest | null>(null);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  function handleLinkCreated(item: HistoryItem) {
    setHistory((prev) => upsertHistoryItem(prev, item));
  }

  function handleRemoveHistory(code: string) {
    setHistory((prev) => removeHistoryItem(prev, code));
  }

  function handleClearHistory() {
    setHistory([]);
  }

  function handleClicksUpdated(code: string, clicks: number) {
    setHistory((prev) => updateHistoryClicks(prev, code, clicks));
  }

  function handleSelectAlias(alias: string) {
    setPrefillAlias({value: alias, nonce: Date.now()});
    const heroEl = document.getElementById('shorten');
    heroEl?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <Header />

      <main className="flex-1">
        <section
          id="shorten"
          className="relative scroll-mt-16 overflow-x-clip pt-14 pb-16 sm:pt-20 sm:pb-24"
        >
          {/* Horizon glow backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="horizon-backdrop absolute inset-x-[-15%] top-[18%] bottom-[-8%]" />
            <div className="horizon-core-beam absolute inset-x-[-10%] bottom-[20%] h-14 opacity-70 sm:bottom-[22%] sm:h-16" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-bg via-bg/85 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
            <EyebrowPill label="rks.biz.id · PEMENDEK TAUTAN & QR" />

            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
              Tautan panjang.
              <span className="block text-accent">Jadi ringkas.</span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
              Tempel alamat web apa saja untuk membuat link rks.biz.id beserta kode QR siap unduh,
              gratis dan tanpa perlu daftar akun.
            </p>

            <ShortenForm
              onLinkCreated={handleLinkCreated}
              onClicksUpdated={handleClicksUpdated}
              prefillAlias={prefillAlias}
            />

            <p className="mt-12 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.18em] text-accent/85 sm:mt-16">
              <span>LINK PENDEK</span>
              <span aria-hidden="true" className="text-accent/50">
                &middot;
              </span>
              <span>KODE QR</span>
              <span aria-hidden="true" className="text-accent/50">
                &middot;
              </span>
              <span>TANPA LOGIN</span>
            </p>
          </div>
        </section>

        {/* 4-column real highlights */}
        <section aria-label="Ringkasan fitur" className="border-t border-white/[0.08] py-10 sm:py-12">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <dl className="grid grid-cols-2 gap-y-8 md:grid-cols-4 md:divide-x md:divide-white/10">
              {HIGHLIGHTS.map((item, index) => (
                <div
                  key={item.value}
                  className={index > 0 ? 'md:pl-8' : ''}
                >
                  <dt className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                    {item.value}
                  </dt>
                  <dd className="mt-1.5 text-xs text-ink-soft sm:text-sm">{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <LinkHistory
          items={history}
          onRemove={handleRemoveHistory}
          onClear={handleClearHistory}
          onClicksUpdated={handleClicksUpdated}
        />

        <HowItWorks />
        <UseCases onSelectAlias={handleSelectAlias} />
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
