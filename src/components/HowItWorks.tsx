const STEPS = [
  {
    number: '01',
    title: 'Tempel tautan tujuan',
    description:
      'Masukkan alamat web panjang dari dokumen kerja, formulir pendaftaran, marketplace, atau halaman apa pun yang diawali http:// atau https://.',
  },
  {
    number: '02',
    title: 'Tulis alias bila perlu',
    description:
      'Biarkan sistem membuat kode acak 5 karakter yang singkat, atau ketik sendiri alias 3 sampai 32 karakter agar sesuai dengan isi tautan.',
  },
  {
    number: '03',
    title: 'Salin link atau unduh QR',
    description:
      'Tempel rks.biz.id/kode langsung ke ruang chat dan media sosial, atau unduh gambar kode QR untuk dipasang pada slide maupun cetakan.',
  },
] as const;

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-16 border-t border-border py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
          01 &mdash; CARA KERJA
        </p>
        <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Cara Kerja
        </h2>
        <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-ink-soft">
          Tiga langkah dari tautan panjang sampai siap ditempel atau dicetak.
        </p>

        <ol className="mt-8 grid grid-cols-1 border-t border-border md:grid-cols-3 md:divide-x md:divide-border">
          {STEPS.map((step, index) => (
            <li
              key={step.number}
              className={`py-6 md:py-7 ${
                index > 0 ? 'border-t border-border md:border-t-0 md:pl-7' : ''
              } ${index < STEPS.length - 1 ? 'md:pr-7' : ''}`}
            >
              <span className="font-mono text-xs font-medium text-accent">{step.number}</span>
              <h3 className="mt-2.5 text-base font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
