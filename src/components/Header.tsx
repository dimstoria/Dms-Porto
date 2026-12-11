import {Link2} from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border-soft/70 bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <a href="/" className="flex items-center gap-2 font-semibold text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-accent text-white">
            <Link2 className="h-4.5 w-4.5" strokeWidth={2.5} />
          </span>
          <span className="text-lg tracking-tight">Ringkas</span>
        </a>
        <nav className="flex items-center gap-6 text-sm font-medium text-ink-soft">
          <a href="#fitur" className="hidden transition hover:text-ink sm:inline">
            Fitur
          </a>
          <a
            href="#shorten"
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            Persingkat Link
          </a>
        </nav>
      </div>
    </header>
  );
}
