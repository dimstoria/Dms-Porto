import {Menu, X} from 'lucide-react';
import {useState} from 'react';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="#shorten"
          onClick={() => setMobileOpen(false)}
          aria-label="Ringkas by DmsLabs, kembali ke atas"
          className="flex items-center"
        >
          <img
            src="/logo-ringkas-lockup.png"
            alt="Ringkas by DmsLabs"
            width={1592}
            height={506}
            className="h-7 w-auto brightness-0 sm:h-8"
          />
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-xs font-normal text-zinc-500 md:flex"
        >
          <a href="#cara-kerja" className="transition hover:text-zinc-950">
            Cara Kerja
          </a>
          <a href="#contoh-pakai" className="transition hover:text-zinc-950">
            Contoh Pakai
          </a>
          <a href="#faq" className="transition hover:text-zinc-950">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <a href="#shorten" className="btn-white-pill px-4 py-2 text-xs">
            Buat Link
          </a>
          <button
            type="button"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            aria-controls="mobileMenu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition hover:bg-zinc-100 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobileMenu"
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } border-t border-zinc-200 bg-white px-5 py-4 md:hidden`}
      >
        <div className="flex flex-col gap-3 text-sm text-zinc-700">
          <a
            href="#shorten"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-zinc-950"
          >
            Buat Link
          </a>
          <a
            href="#cara-kerja"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-zinc-950"
          >
            Cara Kerja
          </a>
          <a
            href="#contoh-pakai"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-zinc-950"
          >
            Contoh Pakai
          </a>
          <a
            href="#faq"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-zinc-950"
          >
            FAQ
          </a>
        </div>
      </div>
    </header>
  );
}
