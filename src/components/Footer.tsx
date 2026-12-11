export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.06] bg-[#04060d] py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-lg space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
              <span className="h-2 w-2 rounded-full bg-sky-300 shadow-[0_0_8px_#93c5fd]" />
              <span>Ringkas &middot; rks.biz.id</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Ringkas (rks.biz.id) adalah pemendek tautan dan pembuat kode QR gratis untuk
              pemakaian sehari-hari. Tanpa pendaftaran akun dan tanpa pelacakan profil pribadi.
            </p>
          </div>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-400"
          >
            <a href="#shorten" className="transition hover:text-white">
              Buat Link
            </a>
            <span aria-hidden="true" className="text-white/20">
              &middot;
            </span>
            <a href="#cara-kerja" className="transition hover:text-white">
              Cara Kerja
            </a>
            <span aria-hidden="true" className="text-white/20">
              &middot;
            </span>
            <a href="#contoh-pakai" className="transition hover:text-white">
              Contoh Pakai
            </a>
            <span aria-hidden="true" className="text-white/20">
              &middot;
            </span>
            <a href="#faq" className="transition hover:text-white">
              FAQ
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p className="font-mono">&copy; {year} Ringkas &middot; rks.biz.id</p>
          <p>Riwayat pembuatan tautan hanya disimpan secara lokal di browser perangkat Anda.</p>
        </div>
      </div>
    </footer>
  );
}
