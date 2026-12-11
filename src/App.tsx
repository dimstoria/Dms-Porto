import {Sparkles} from 'lucide-react';
import {FeatureGrid} from './components/FeatureGrid.js';
import {Footer} from './components/Footer.js';
import {Header} from './components/Header.js';
import {HeroGraphic} from './components/HeroGraphic.js';
import {ShortenForm} from './components/ShortenForm.js';

function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />

      <main className="flex flex-1 flex-col">
        <section className="relative flex flex-1 flex-col items-center overflow-hidden">
          <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-6">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <span className="animate-fade-in-up flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-light px-3.5 py-1.5 text-xs font-semibold tracking-wide text-brand">
                <Sparkles className="h-3.5 w-3.5" />
                Gratis &middot; Tanpa Login &middot; Tanpa Ribet
              </span>

              <h1 className="animate-fade-in-up animation-delay-100 mt-5 max-w-xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                Persingkat Tautan Panjang dalam Hitungan Detik
              </h1>
              <p className="animate-fade-in-up animation-delay-200 mt-4 max-w-lg text-lg text-ink-soft">
                Ubah URL panjang jadi short link yang rapi, mudah dibagikan, dan siap dipakai di mana
                saja.
              </p>

              <div className="animate-fade-in-up animation-delay-200 mt-10 w-full">
                <ShortenForm />
              </div>
            </div>

            <div className="hidden lg:block" aria-hidden="true">
              <HeroGraphic />
            </div>
          </div>
        </section>

        <FeatureGrid />
      </main>

      <Footer />
    </div>
  );
}

export default App;
