import {Sparkles} from 'lucide-react';
import {FeatureGrid} from './components/FeatureGrid.js';
import {Footer} from './components/Footer.js';
import {Header} from './components/Header.js';
import {ShortenForm} from './components/ShortenForm.js';

function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />

      <main className="flex flex-1 flex-col">
        <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <div className="absolute left-1/2 top-[-12rem] h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-brand/20 blur-3xl" />
            <div className="absolute right-[-6rem] top-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
            <div className="absolute bottom-[-8rem] left-[-6rem] h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
          </div>

          <div className="mx-auto flex max-w-5xl flex-col items-center px-5 py-16 text-center">
            <span className="animate-fade-in-up flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-light px-3.5 py-1.5 text-xs font-semibold text-brand">
              <Sparkles className="h-3.5 w-3.5" />
              Gratis &middot; Tanpa Login &middot; Tanpa Ribet
            </span>

            <h1 className="animate-fade-in-up animation-delay-100 mt-5 max-w-2xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Persingkat Tautan Panjang dalam Hitungan Detik
            </h1>
            <p className="animate-fade-in-up animation-delay-200 mt-4 max-w-xl text-lg text-ink-soft">
              Ubah URL panjang jadi short link yang rapi, mudah dibagikan, dan siap dipakai di mana
              saja.
            </p>

            <div className="animate-fade-in-up animation-delay-200 mt-10 w-full">
              <ShortenForm />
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
