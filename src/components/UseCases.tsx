import {ArrowRight, Check, ExternalLink, FileText, QrCode, Store} from 'lucide-react';
import {EyebrowPill} from './EyebrowPill.js';

interface UseCasesProps {
  onSelectAlias: (alias: string) => void;
}

const USE_CASES = [
  {
    id: 'umkm',
    category: 'UMKM · WHATSAPP',
    title: 'Katalog UMKM & Chat WhatsApp',
    alias: 'menu-kopisusu',
    example: 'rks.biz.id/menu-kopisusu',
    description:
      'Mengganti link katalog PDF, Google Drive, atau format order WhatsApp yang panjang supaya pesan ke pelanggan tampak rapi dan jelas asalnya.',
  },
  {
    id: 'social',
    category: 'MEDIA SOSIAL',
    title: 'Bio Instagram, TikTok, dan X',
    alias: 'toko-keramik',
    example: 'rks.biz.id/toko-keramik',
    description:
      'Menghemat ruang profil yang terbatas dengan alamat singkat yang tetap mudah diingat dan diketik ulang oleh pembeli.',
  },
  {
    id: 'event',
    category: 'ACARA & FORMULIR',
    title: 'Acara Kampus, Komunitas & Formulir',
    alias: 'daftar-seminar26',
    example: 'rks.biz.id/daftar-seminar26',
    description:
      'Memudahkan panitia menyebarkan tautan Google Forms tanpa deretan huruf acak panjang yang sering terpotong di grup pesan.',
  },
  {
    id: 'slide',
    category: 'PRESENTASI & CETAK',
    title: 'Slide Presentasi & Cetak Poster QR',
    alias: 'materi-rapat',
    example: 'rks.biz.id/materi-rapat',
    description:
      'Peserta rapat atau pengunjung acara cukup memindai kode QR dari layar dan poster, atau mengetik alamat pendeknya tanpa rawan salah ketik.',
  },
] as const;

type ScenarioId = (typeof USE_CASES)[number]['id'];

function ScenarioMockup({id, example}: {id: ScenarioId; example: string}) {
  if (id === 'umkm') {
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-white/10 bg-[#0B101D]/90 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink">
              <Store className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Kopi Susu Harian
            </span>
            <span className="font-mono text-[10px] text-ink-muted">10:14</span>
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            Halo kak, daftar menu &amp; harga terbaru bisa dicek di sini ya:
          </p>
          <div className="mt-2.5 flex items-center justify-between rounded-lg border border-accent/25 bg-accent/10 px-3 py-2">
            <span className="truncate font-mono text-xs font-medium text-ink">{example}</span>
            <Check className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
          </div>
        </div>
      </div>
    );
  }

  if (id === 'social') {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0B101D]/90 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] font-mono text-xs font-semibold text-accent">
            TK
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-ink">Toko Keramik Studio</p>
            <p className="truncate font-mono text-[11px] text-ink-muted">@tokokeramik.id</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-soft">Keramik buatan tangan · Kirim seluruh Indonesia</p>
        <div className="mt-3 flex items-center justify-between rounded-lg border border-white/12 bg-[#060913] px-3 py-2">
          <span className="truncate font-mono text-xs text-accent">{example}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-soft" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (id === 'event') {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0B101D]/90 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink">
            <FileText className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Formulir Pendaftaran
          </span>
          <span className="rounded-full border border-success-border bg-success-bg px-2 py-0.5 font-mono text-[10px] text-success">
            Aktif
          </span>
        </div>
        <p className="mt-2 truncate font-mono text-[11px] text-ink-muted line-through">
          docs.google.com/forms/d/e/1FAIpQLSc9x...
        </p>
        <div className="mt-2.5 flex items-center justify-between rounded-lg border border-accent/25 bg-[#060913] px-3 py-2">
          <span className="truncate font-mono text-xs font-medium text-ink">{example}</span>
          <span className="font-mono text-[10px] text-accent">302</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#0B101D]/90 p-4">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-white p-2 text-[#060913]">
        <QrCode className="h-11 w-11" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
          Slide · Poster PNG
        </p>
        <p className="mt-1 truncate font-mono text-xs font-semibold text-ink">{example}</p>
        <p className="mt-1.5 text-[11px] text-ink-soft">Pindai langsung dari layar atau cetak</p>
      </div>
    </div>
  );
}

export function UseCases({onSelectAlias}: UseCasesProps) {
  return (
    <section id="contoh-pakai" className="scroll-mt-16 border-t border-white/[0.08] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <EyebrowPill label="CONTOH PEMAKAIAN" />
          <h2 className="mt-5 text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">
            Satu link pendek.
            <span className="block text-accent">Rapi di semua saluran.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
            Tautan pendek lebih meyakinkan untuk dibuka dan tidak memenuhi layar percakapan.
          </p>
        </div>

        <div className="mt-12 space-y-5">
          {USE_CASES.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-white/[0.09] bg-surface p-4 transition-colors hover:border-white/16 sm:p-6 md:grid-cols-[0.95fr_1.05fr] md:gap-8"
            >
              <div className="mockup-glow relative flex min-h-[188px] flex-col justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#070B14] p-5">
                <ScenarioMockup id={item.id} example={item.example} />
              </div>

              <div className="px-1 py-1 md:px-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                  {item.category}
                </p>
                <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{item.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectAlias(item.alias)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-accent"
                  >
                    <span>Coba Alias Ini</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs text-ink-muted">{item.example}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
