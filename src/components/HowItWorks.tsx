import {EyebrowPill} from './EyebrowPill.js';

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
    <section id="cara-kerja" className="scroll-mt-16 border-t border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <EyebrowPill label="CARA KERJA" />
          <h2 className="mt-5 text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">
            Tiga langkah cepat.
            <span className="block text-accent">Siap tempel atau cetak.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
            Dari tautan panjang sampai link pendek dan kode QR dalam hitungan detik.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="rounded-2xl border border-white/[0.08] bg-surface p-6 transition-colors hover:border-white/14"
            >
              <span className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-xs font-medium text-accent">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
