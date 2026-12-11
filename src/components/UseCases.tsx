const USE_CASES = [
  {
    title: 'Katalog UMKM & Chat WhatsApp',
    example: 'rks.biz.id/menu-kopisusu',
    description:
      'Mengganti link katalog PDF, Google Drive, atau format order WhatsApp yang panjang supaya pesan ke pelanggan tampak rapi dan jelas asalnya.',
  },
  {
    title: 'Bio Instagram, TikTok, dan X',
    example: 'rks.biz.id/toko-keramik',
    description:
      'Menghemat ruang profil yang terbatas dengan alamat singkat yang tetap mudah diingat dan diketik ulang oleh pembeli.',
  },
  {
    title: 'Acara Kampus, Komunitas & Formulir',
    example: 'rks.biz.id/daftar-seminar26',
    description:
      'Memudahkan panitia menyebarkan tautan Google Forms tanpa deretan huruf acak panjang yang sering terpotong di grup pesan.',
  },
  {
    title: 'Slide Presentasi & Cetak Poster QR',
    example: 'rks.biz.id/materi-rapat',
    description:
      'Peserta rapat atau pengunjung acara cukup memindai kode QR dari layar dan poster, atau mengetik alamat pendeknya tanpa rawan salah ketik.',
  },
] as const;

export function UseCases() {
  return (
    <section id="contoh-pakai" className="scroll-mt-16 border-t border-border py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
          02 &mdash; CONTOH PEMAKAIAN
        </p>
        <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Contoh Pemakaian Sehari-hari
        </h2>
        <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-ink-soft">
          Tautan pendek lebih meyakinkan untuk dibuka dan tidak memenuhi layar percakapan.
        </p>

        <div className="mt-8 grid grid-cols-1 border-t border-border sm:grid-cols-2">
          {USE_CASES.map((item, index) => {
            const isRightCol = index % 2 === 1;
            const isSecondRow = index >= 2;

            return (
              <article
                key={item.example}
                className={`py-6 sm:py-7 ${
                  index > 0 ? 'border-t border-border' : ''
                } ${isSecondRow ? 'sm:border-t sm:border-border' : 'sm:border-t-0'} ${
                  isRightCol ? 'sm:border-l sm:border-border sm:pl-8' : 'sm:pr-8'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                  <span className="rounded bg-accent-tint px-2 py-0.5 font-mono text-xs font-medium text-accent">
                    {item.example}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
