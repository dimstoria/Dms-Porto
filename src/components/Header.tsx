export function Header() {
  return (
    <header className="sticky top-0 z-20 h-16 border-b border-border bg-bg/90 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#shorten" className="flex items-center gap-2.5 text-ink">
          <svg
            width="28"
            height="28"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="64" height="64" rx="14" fill="#B85422" />
            <path
              d="M14 15H31.5C38.8 15 43 19.2 43 25.4C43 30.5 39.7 34.3 34.4 35.3L43.2 49H34.8L27 36H21.2V49H14V15ZM21.2 21.4V29.8H30.4C33.8 29.8 35.8 28.1 35.8 25.6C35.8 23.1 33.8 21.4 30.4 21.4H21.2Z"
              fill="#FFFDF8"
            />
            <rect x="44.5" y="44" width="7.5" height="5" rx="1.5" fill="#FFFDF8" />
          </svg>
          <span className="font-display text-xl font-medium tracking-tight text-ink">Ringkas</span>
          <span className="hidden font-mono text-xs text-ink-soft sm:inline">/ rks.biz.id</span>
        </a>

        <nav aria-label="Navigasi utama" className="flex items-center gap-5 sm:gap-7">
          <a
            href="#cara-kerja"
            className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Cara Kerja
          </a>
          <a
            href="#contoh-pakai"
            className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Contoh Pakai
          </a>
          <a
            href="#faq"
            className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            FAQ
          </a>
        </nav>
      </div>
    </header>
  );
}
