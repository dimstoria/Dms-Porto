export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-lg space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-800">
              <span className="h-2 w-2 rounded-full bg-zinc-900" />
              <span>Ringkas &middot; rks.biz.id</span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500">
              Ringkas (rks.biz.id) adalah pemendek tautan dan pembuat kode QR gratis untuk
              pemakaian sehari-hari. Tanpa pendaftaran akun dan tanpa pelacakan profil pribadi.
            </p>
          </div>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-zinc-500"
          >
            <a href="#shorten" className="transition hover:text-zinc-950">
              Buat Link
            </a>
            <span aria-hidden="true" className="text-zinc-300">
              &middot;
            </span>
            <a href="#cara-kerja" className="transition hover:text-zinc-950">
              Cara Kerja
            </a>
            <span aria-hidden="true" className="text-zinc-300">
              &middot;
            </span>
            <a href="#contoh-pakai" className="transition hover:text-zinc-950">
              Contoh Pakai
            </a>
            <span aria-hidden="true" className="text-zinc-300">
              &middot;
            </span>
            <a href="#faq" className="transition hover:text-zinc-950">
              FAQ
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p className="font-mono">&copy; {year} Ringkas &middot; rks.biz.id</p>
          <p>Riwayat pembuatan tautan hanya disimpan secara lokal di browser perangkat Anda.</p>
        </div>
      </div>
    </footer>
  );
}
