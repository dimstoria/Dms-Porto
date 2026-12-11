import {Infinity as InfinityIcon, ShieldCheck, Tag, Zap} from 'lucide-react';

const FEATURES = [
  {
    icon: Zap,
    title: 'Instan',
    description: 'Short link dibuat dalam hitungan detik, langsung bisa dibagikan.',
  },
  {
    icon: ShieldCheck,
    title: 'Aman & Andal',
    description: 'Setiap link tersimpan di database dan redirect langsung ke tujuan aslinya.',
  },
  {
    icon: Tag,
    title: 'Alias Custom',
    description: 'Ganti kode acak dengan alias sendiri yang lebih mudah diingat.',
  },
  {
    icon: InfinityIcon,
    title: 'Gratis Tanpa Batas',
    description: 'Buat sebanyak yang Anda butuhkan, tanpa biaya dan tanpa akun.',
  },
];

export function FeatureGrid() {
  return (
    <section id="fitur" className="mx-auto max-w-5xl px-5 py-16">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <div
            key={feature.title}
            className="card-shadow group rounded-2xl border border-border-soft bg-surface p-5 transition duration-300 hover:-translate-y-1 hover:border-brand/30"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-light to-accent-light text-brand transition group-hover:scale-110">
              <feature.icon className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <h3 className="mt-4 font-semibold text-ink">{feature.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
