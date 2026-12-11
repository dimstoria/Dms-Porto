import {Check, ExternalLink, FileText, QrCode, Store} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {EyebrowPill} from './EyebrowPill.js';

interface UseCasesProps {
  onSelectAlias: (alias: string) => void;
}

type FilterKey = 'all' | 'umkm-medsos' | 'acara-cetak';

const FILTER_OPTIONS: readonly {key: FilterKey; label: string}[] = [
  {key: 'all', label: 'Semua'},
  {key: 'umkm-medsos', label: 'UMKM & Medsos'},
  {key: 'acara-cetak', label: 'Acara & Cetak'},
];

const USE_CASES = [
  {
    id: 'umkm',
    group: 'umkm-medsos' as const,
    category: 'UMKM · WHATSAPP',
    title: 'Katalog UMKM & Chat WhatsApp',
    alias: 'menu-kopisusu',
    example: 'rks.biz.id/menu-kopisusu',
    description:
      'Mengganti link katalog PDF, Google Drive, atau format order WhatsApp yang panjang supaya pesan ke pelanggan tampak rapi dan jelas asalnya.',
  },
  {
    id: 'social',
    group: 'umkm-medsos' as const,
    category: 'MEDIA SOSIAL',
    title: 'Bio Instagram, TikTok, dan X',
    alias: 'toko-keramik',
    example: 'rks.biz.id/toko-keramik',
    description:
      'Menghemat ruang profil yang terbatas dengan alamat singkat yang tetap mudah diingat dan diketik ulang oleh pembeli.',
  },
  {
    id: 'event',
    group: 'acara-cetak' as const,
    category: 'ACARA & FORMULIR',
    title: 'Acara Kampus, Komunitas & Formulir',
    alias: 'daftar-seminar26',
    example: 'rks.biz.id/daftar-seminar26',
    description:
      'Memudahkan panitia menyebarkan tautan Google Forms tanpa deretan huruf acak panjang yang sering terpotong di grup pesan.',
  },
  {
    id: 'slide',
    group: 'acara-cetak' as const,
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
      <div className="glass-widget w-full max-w-[260px] rounded-xl p-4">
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-sky-400/15 text-sky-300">
              <Store className="h-3 w-3" aria-hidden="true" />
            </span>
            <span className="font-medium text-white">Kopi Susu Harian</span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">10:14</span>
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
          Daftar menu &amp; harga terbaru bisa dibuka lewat link ini:
        </p>
        <div className="mt-3 flex items-center justify-between rounded-lg border border-sky-400/30 bg-sky-400/10 px-3 py-2">
          <span className="truncate font-mono text-[11px] font-medium text-sky-100">{example}</span>
          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (id === 'social') {
    return (
      <div className="glass-widget w-full max-w-[260px] rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-sky-400/10 font-mono text-[11px] font-medium text-sky-200">
            TK
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white">Toko Keramik Studio</p>
            <p className="truncate font-mono text-[10px] text-slate-500">@tokokeramik.id</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-400">Keramik buatan tangan · Kirim se-Indonesia</p>
        <div className="mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-[#050811]/80 px-3 py-2">
          <span className="truncate font-mono text-[11px] text-[#93c5fd]">{example}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (id === 'event') {
    return (
      <div className="glass-widget w-full max-w-[260px] rounded-xl p-4">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-white">
            <FileText className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            Formulir Pendaftaran
          </span>
          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
            Aktif
          </span>
        </div>
        <p className="mt-2.5 truncate font-mono text-[10px] text-slate-500 line-through">
          docs.google.com/forms/d/e/1FAIpQLSc9x...
        </p>
        <div className="mt-2.5 flex items-center justify-between rounded-lg border border-sky-400/30 bg-[#050811]/80 px-3 py-2">
          <span className="truncate font-mono text-[11px] font-medium text-white">{example}</span>
          <span className="font-mono text-[10px] text-sky-300">302</span>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-widget flex w-full max-w-[260px] items-center gap-3.5 rounded-xl p-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white p-1.5 text-[#050811]">
        <QrCode className="h-10 w-10" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          Slide · Poster PNG
        </p>
        <p className="mt-1 truncate font-mono text-[11px] font-medium text-white">{example}</p>
        <p className="mt-1 text-[10px] text-sky-300">Siap pindai &amp; cetak</p>
      </div>
    </div>
  );
}

export function UseCases({onSelectAlias}: UseCasesProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [indicator, setIndicator] = useState<{x: number; y: number; width: number; height: number} | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Partial<Record<FilterKey, HTMLButtonElement | null>>>({});

  const visibleCases =
    activeFilter === 'all'
      ? USE_CASES
      : USE_CASES.filter((item) => item.group === activeFilter);

  useEffect(() => {
    let cancelled = false;

    function update() {
      const button = buttonRefs.current[activeFilter];
      if (!button || cancelled) return;
      setIndicator({
        x: button.offsetLeft,
        y: button.offsetTop,
        width: button.offsetWidth,
        height: button.offsetHeight,
      });
    }

    update();
    window.addEventListener('resize', update);

    const track = trackRef.current;
    let resizeObserver: ResizeObserver | null = null;
    if (track && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(update);
      resizeObserver.observe(track);
    }

    void document.fonts?.ready.then(update);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', update);
      resizeObserver?.disconnect();
    };
  }, [activeFilter]);

  return (
    <section id="contoh-pakai" className="scroll-mt-16 border-t border-white/[0.06] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center" data-rks-reveal>
          <EyebrowPill label="Contoh Pemakaian" className="mb-5" />
          <h2 className="font-display text-3xl font-medium tracking-[-0.015em] text-white sm:text-5xl sm:leading-[1.12]">
            Satu link pendek.
            <br />
            <span className="text-[#93c5fd]">Rapi di semua saluran.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
            Tautan pendek lebih meyakinkan untuk dibuka dan tidak memenuhi layar percakapan.
          </p>

          <div
            id="filterBar"
            role="group"
            aria-label="Filter contoh pemakaian"
            className="mt-8 flex justify-center"
          >
            <div
              ref={trackRef}
              className="rks-filter-track max-w-full flex-wrap justify-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] p-1"
            >
              <span
                aria-hidden="true"
                className="rks-filter-indicator"
                style={
                  indicator
                    ? {
                        transform: `translate(${indicator.x}px, ${indicator.y}px)`,
                        width: `${indicator.width}px`,
                        height: `${indicator.height}px`,
                      }
                    : {opacity: 0}
                }
              />
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option.key;
                return (
                  <button
                    key={option.key}
                    ref={(node) => {
                      buttonRefs.current[option.key] = node;
                    }}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(option.key)}
                    className={
                      isActive
                        ? 'cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-medium text-sky-200 transition-colors'
                        : 'cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] text-slate-400 transition-colors hover:text-white'
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div id="cardsContainer" key={activeFilter} className="mt-12 space-y-5">
          {visibleCases.map((item, index) => (
            <article
              key={item.id}
              style={{animationDelay: `${index * 45}ms`}}
              className="feature-card rks-hover-card rks-card-fade grid grid-cols-1 gap-6 p-4 sm:p-5 md:grid-cols-12 md:items-center"
            >
              <div className="mockup-pane flex min-h-[210px] items-center justify-center p-6 md:col-span-5">
                <ScenarioMockup id={item.id} example={item.example} />
              </div>

              <div className="flex flex-col justify-between px-2 py-2 md:col-span-7 md:px-4">
                <div>
                  <span className="text-[10px] font-medium tracking-[0.16em] text-slate-500 uppercase">
                    {item.category}
                  </span>
                  <h3 className="font-display mt-2.5 text-xl font-medium leading-snug text-white sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectAlias(item.alias)}
                    className="btn-white-pill inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs"
                  >
                    <span>Coba Alias Ini</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="font-mono text-xs text-slate-500">{item.example}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
