import {Plus} from 'lucide-react';
import {useState} from 'react';
import {EyebrowPill} from './EyebrowPill.js';

const FAQ_ITEMS = [
  {
    question: 'Apakah Ringkas benar-benar gratis dan tanpa daftar akun?',
    answer:
      'Ya. Anda bisa langsung membuat link pendek dan mengunduh kode QR tanpa registrasi, tanpa biaya langganan, serta tanpa kuota harian untuk pemakaian wajar.',
  },
  {
    question: 'Apakah link yang sudah dibuat bisa kedaluwarsa?',
    answer:
      'Tidak ada masa kedaluwarsa otomatis. Selama layanan Ringkas berjalan, setiap link tersimpan di basis data dan tetap mengarahkan pengunjung ke alamat tujuan aslinya.',
  },
  {
    question: 'Apa aturan membuat nama alias sendiri?',
    answer:
      'Gunakan 3 sampai 32 karakter yang terdiri dari huruf (a-z, A-Z), angka (0-9), tanda hubung (-), atau garis bawah (_) tanpa spasi. Selama kombinasi tersebut belum dipakai orang lain, alias langsung aktif.',
  },
  {
    question: 'Bisakah saya mengedit tujuan link atau menghapus link yang telanjur dibuat?',
    answer:
      'Belum bisa. Karena Ringkas tidak memakai sistem login demi menjaga kepraktisan dan privasi, tidak ada akun pemilik untuk mengubah link yang sudah tersimpan di server. Pastikan URL tujuan dan ejaan alias sudah tepat sebelum menekan tombol.',
  },
  {
    question: 'Data apa saja yang disimpan oleh Ringkas?',
    answer:
      'Server hanya mencatat kode pendek, URL tujuan asli, waktu pembuatan, dan jumlah klik dasar pada tautan. Riwayat link yang muncul di halaman ini hanya disimpan secara lokal di browser perangkat Anda dan tidak membentuk profil pengguna.',
  },
] as const;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function toggleItem(index: number) {
    setOpenIndex((prev) => (prev === index ? null : index));
  }

  return (
    <section id="faq" className="scroll-mt-16 border-t border-white/[0.06] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.38fr_0.62fr] lg:gap-12">
          <div data-rks-reveal>
            <EyebrowPill label="Pertanyaan Umum" className="mb-5 justify-start" />
            <h2 className="font-display text-3xl font-medium tracking-[-0.015em] text-white sm:text-4xl">
              Pertanyaan Umum
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Jawaban jujur seputar cara kerja, aturan alias, dan penyimpanan data di Ringkas.
            </p>
          </div>

          <div
            data-rks-reveal
            className="divide-y divide-white/[0.08] overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#0c111e]"
          >
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const buttonId = `faq-button-${index}`;

              return (
                <div
                  key={item.question}
                  className={`rks-faq-item px-5 sm:px-6 ${isOpen ? 'is-open' : ''}`}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(index)}
                      className="flex w-full cursor-pointer items-start justify-between gap-4 py-5 text-left text-sm font-medium text-white transition-colors hover:text-[#93c5fd] sm:text-base"
                    >
                      <span>{item.question}</span>
                      <Plus
                        aria-hidden="true"
                        className="rks-faq-icon mt-0.5 h-4 w-4 shrink-0 text-[#93c5fd]"
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    className={`rks-collapse ${isOpen ? 'is-open' : ''}`}
                  >
                    <div className="rks-collapse-inner">
                      <div className="pb-5 pr-8 text-xs leading-relaxed text-slate-400 sm:text-sm">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
