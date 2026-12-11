import {Menu, X} from 'lucide-react';
import {useState} from 'react';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.05] bg-[#050811]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="#shorten"
          onClick={() => setMobileOpen(false)}
          className="font-display flex items-center gap-2.5 text-base font-semibold tracking-tight text-white"
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-white/5"
          >
            <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_#93c5fd]" />
          </span>
          <span>Ringkas</span>
          <span className="hidden font-mono text-[11px] font-normal text-slate-500 sm:inline">
            / rks.biz.id
          </span>
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-xs font-normal text-slate-400 md:flex"
        >
          <a href="#cara-kerja" className="transition hover:text-white">
            Cara Kerja
          </a>
          <a href="#contoh-pakai" className="transition hover:text-white">
            Contoh Pakai
          </a>
          <a href="#faq" className="transition hover:text-white">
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
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-slate-300 transition hover:bg-white/5 md:hidden"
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
        } border-t border-white/[0.06] bg-[#070b16] px-5 py-4 md:hidden`}
      >
        <div className="flex flex-col gap-3 text-sm text-slate-300">
          <a
            href="#shorten"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-white"
          >
            Buat Link
          </a>
          <a
            href="#cara-kerja"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-white"
          >
            Cara Kerja
          </a>
          <a
            href="#contoh-pakai"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-white"
          >
            Contoh Pakai
          </a>
          <a
            href="#faq"
            onClick={() => setMobileOpen(false)}
            className="transition hover:text-white"
          >
            FAQ
          </a>
        </div>
      </div>
    </header>
  );
}
