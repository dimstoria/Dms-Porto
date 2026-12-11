import type {CSSProperties} from 'react';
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
    <section id="cara-kerja" className="scroll-mt-16 border-t border-white/[0.06] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center" data-rks-reveal>
          <EyebrowPill label="Cara Kerja" className="mb-5" />
          <h2 className="font-display text-3xl font-medium tracking-[-0.015em] text-white sm:text-5xl sm:leading-[1.12]">
            Tiga langkah cepat.
            <br />
            <span className="text-[#93c5fd]">Siap tempel atau cetak.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
            Dari tautan panjang sampai link pendek dan kode QR dalam hitungan detik.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.number}
              data-rks-reveal
              style={{'--reveal-delay': `${index * 70}ms`} as CSSProperties}
              className="feature-card rks-hover-card p-6"
            >
              <span className="inline-flex rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-sky-200">
                {step.number}
              </span>
              <h3 className="font-display mt-4 text-lg font-medium leading-snug text-white">{step.title}</h3>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
