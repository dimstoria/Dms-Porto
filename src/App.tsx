import {useEffect, useState} from 'react';
import {FaqSection} from './components/FaqSection.js';
import {Footer} from './components/Footer.js';
import {Header} from './components/Header.js';
import {HowItWorks} from './components/HowItWorks.js';
import {LinkHistory} from './components/LinkHistory.js';
import {ShortenForm} from './components/ShortenForm.js';
import {UseCases} from './components/UseCases.js';
import {
  loadHistory,
  removeHistoryItem,
  saveHistory,
  updateHistoryClicks,
  upsertHistoryItem,
  type HistoryItem,
} from './lib/history.js';

function App() {
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());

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

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <Header />

      <main className="flex-1">
        <section id="shorten" className="scroll-mt-16 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
              PEMENDEK TAUTAN &middot; RKS.BIZ.ID
            </p>

            <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.5rem]">
              Rapikan tautan panjang jadi link pendek yang enak dibaca
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Tempel alamat web apa saja untuk membuat link rks.biz.id beserta kode QR, gratis dan
              tanpa perlu daftar akun.
            </p>

            <ShortenForm
              onLinkCreated={handleLinkCreated}
              onClicksUpdated={handleClicksUpdated}
            />
          </div>
        </section>

        <LinkHistory
          items={history}
          onRemove={handleRemoveHistory}
          onClear={handleClearHistory}
          onClicksUpdated={handleClicksUpdated}
        />

        <HowItWorks />
        <UseCases />
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
