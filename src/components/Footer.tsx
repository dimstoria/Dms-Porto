export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.08] bg-bg-subtle py-10">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-lg space-y-2">
            <p className="text-sm font-medium text-ink">
              Ringkas (rks.biz.id) adalah pemendek tautan dan pembuat kode QR gratis untuk
              pemakaian sehari-hari.
            </p>
            <p className="text-xs leading-relaxed text-ink-soft">
              Tanpa pendaftaran akun dan tanpa pelacakan profil pribadi. Riwayat pembuatan tautan
              hanya disimpan di browser perangkat Anda.
            </p>
          </div>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-ink-soft"
          >
            <a href="#shorten" className="transition-colors hover:text-ink">
              Buat Link
            </a>
            <span aria-hidden="true" className="text-white/20">
              &middot;
            </span>
            <a href="#cara-kerja" className="transition-colors hover:text-ink">
              Cara Kerja
            </a>
            <span aria-hidden="true" className="text-white/20">
              &middot;
            </span>
            <a href="#contoh-pakai" className="transition-colors hover:text-ink">
              Contoh Pakai
            </a>
            <span aria-hidden="true" className="text-white/20">
              &middot;
            </span>
            <a href="#faq" className="transition-colors hover:text-ink">
              FAQ
            </a>
          </nav>
        </div>

        <p className="mt-8 border-t border-white/[0.08] pt-6 font-mono text-xs text-ink-muted">
          &copy; {year} Ringkas &middot; rks.biz.id
        </p>
      </div>
    </footer>
  );
}
