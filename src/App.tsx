import {FeatureGrid} from './components/FeatureGrid.js';
import {Footer} from './components/Footer.js';
import {Header} from './components/Header.js';
import {ShortenForm} from './components/ShortenForm.js';

function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />

      <main className="flex-1">
        <section className="mx-auto flex max-w-5xl flex-col items-center px-5 pb-14 pt-16 text-center sm:pt-24">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Persingkat Tautan Panjang dalam Hitungan Detik
          </h1>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">
            Ubah URL panjang jadi short link yang rapi, mudah dibagikan, dan siap dipakai di mana
            saja.
          </p>

          <div className="mt-10 w-full">
            <ShortenForm />
          </div>
        </section>

        <FeatureGrid />
      </main>

      <Footer />
    </div>
  );
}

export default App;
