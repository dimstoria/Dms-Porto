export function Header() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-white/[0.06] bg-bg/80 backdrop-blur-md">
      <div className="mx-auto grid h-full max-w-5xl grid-cols-[1fr_auto] items-center gap-4 px-5 sm:grid-cols-[1fr_auto_1fr] sm:px-8">
        <a href="#shorten" className="inline-flex items-center gap-2.5 justify-self-start text-ink">
          <svg
            width="24"
            height="24"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="64" height="64" rx="14" fill="#0E1424" />
            <rect
              x="2"
              y="2"
              width="60"
              height="60"
              rx="12"
              stroke="#8AB8F0"
              strokeOpacity="0.38"
              strokeWidth="3"
            />
            <path
              d="M14 15H31.5C38.8 15 43 19.2 43 25.4C43 30.5 39.7 34.3 34.4 35.3L43.2 49H34.8L27 36H21.2V49H14V15ZM21.2 21.4V29.8H30.4C33.8 29.8 35.8 28.1 35.8 25.6C35.8 23.1 33.8 21.4 30.4 21.4H21.2Z"
              fill="#F8FAFC"
            />
            <rect x="44.5" y="44" width="7.5" height="5" rx="1.5" fill="#8AB8F0" />
          </svg>
          <span className="text-sm font-semibold tracking-tight text-ink sm:text-base">
            Ringkas
          </span>
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center justify-center gap-7 sm:flex"
        >
          <a
            href="#cara-kerja"
            className="text-xs font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Cara Kerja
          </a>
          <a
            href="#contoh-pakai"
            className="text-xs font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Contoh Pakai
          </a>
          <a
            href="#faq"
            className="text-xs font-medium text-ink-soft transition-colors hover:text-ink"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3 justify-self-end">
          <a
            href="#faq"
            className="text-xs font-medium text-ink-soft transition-colors hover:text-ink sm:hidden"
          >
            FAQ
          </a>
          <a
            href="#shorten"
            className="inline-flex items-center rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#060913] transition-colors hover:bg-accent"
          >
            Buat Link
          </a>
        </div>
      </div>
    </header>
  );
}
