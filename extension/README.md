# Extension Browser Ringkas

Extension Manifest V3 untuk Chrome dan Microsoft Edge. Sekali dipasang, tautan bisa diringkas langsung dari popup extension atau menu klik kanan, tanpa membuka website Ringkas dulu.

Versi 1.2.0 memakai desain popup **Super Ringkas** (lebar 320px, putih bersih, fokus cepat): header satu baris dengan panel Pengaturan lewat ikon gerigi, kartu hasil ringkas, toast sukses hijau yang terpisah dari kotak error merah, dan riwayat ringkas yang menampilkan item terbaru lebih dulu. Ikon toolbar memakai logo pita `R` baru (ubin putih membulat, pita hitam `#09090b`, border tipis `#e4e4e7`).

Semua file yang bisa dipakai langsung ada di folder ini (`extension/`). Zip folder ini apa adanya untuk dikirim ke store; `manifest.json` berada di root zip.

## Cara memasang (unpacked, untuk uji lokal)

### Chrome

1. Buka `chrome://extensions`.
2. Aktifkan **Developer mode** (pengembang) di kanan atas.
3. Klik **Load unpacked** lalu pilih folder `extension/` ini.
4. Klik ikon Ringkas di toolbar (sematkan lewat menu puzzle bila perlu).

### Microsoft Edge

1. Buka `edge://extensions`.
2. Aktifkan **Developer mode** di sidebar kiri.
3. Klik **Load unpacked** lalu pilih folder `extension/` ini.
4. Klik ikon Ringkas di toolbar.

Edge menerima manifest Chrome yang sama. Perbedaan yang mungkin muncul saat uji nyata: dukungan `chrome.action.openPopup()` di Edge bisa berbeda versi; bila tidak tersedia, extension memakai fallback membuka website (lihat Batasan).

## Cara memakai

- Klik ikon Ringkas sekali: URL tab aktif yang sedang dibuka (http/https) terisi otomatis. Klik **Ringkas** untuk membuat tautan pendek, dan hasilnya otomatis tersalin sebagai teks tampil tanpa `https://` (mis. `rks.biz.id/abc123`) — siap ditempel ke WhatsApp. Halaman khusus browser seperti pengaturan tidak bisa dibaca; tempel tautan secara manual.
- Sakelar **Ringkas otomatis saat popup dibuka** (default nonaktif, tersimpan di perangkat) dapat diaktifkan bila kamu ingin tautan langsung diringkas saat popup dibuka. Default-nya nonaktif agar membuka popup tidak langsung memakai kuota. Kedua sakelar pengaturan berada di panel Pengaturan, dibuka lewat ikon gerigi di kanan atas popup.
- Sakelar **Salin otomatis** (default aktif, tersimpan di perangkat) mengendalikan penyalinan otomatis setelah tautan berhasil dibuat. Matikan sakelarnya bila ingin menyalin secara manual.
- Bila URL yang sama persis sudah ada di riwayat extension, hasilnya dipakai ulang dari riwayat tanpa permintaan API baru (tetap disalin otomatis bila sakelar aktif). Menghapus item riwayat membuat URL itu diringkas baru lagi bila diminta. Catatan hasil dari riwayat diberi keterangan kecil di popup.
- Mengubah teks URL setelah hasil tampil akan menghapus panel hasil lama, supaya hasil tidak tertukar dengan URL baru.
- Mau alias sendiri? Centang **Pakai nama alias sendiri**, isi aliasnya, lalu klik **Ringkas**. Permintaan dengan alias tidak memakai cache riwayat.
- Hasil tampil tanpa `https://` (mis. `rks.biz.id/abc123`), persis seperti website. Tombol **Salin** menyalin teks tampil itu; tombol kecil **Lengkap** menyalin versi `https://...`; tombol **Buka** membuka tautan penuh.
- Klik kanan di halaman: **Ringkas halaman ini**. Klik kanan pada link: **Ringkas link ini**. Popup akan terbuka dengan URL tersebut terisi.
- Riwayat ringkasan terakhir (maksimum 8) tersimpan di perangkat ini. Di layar utama hanya item terbaru yang tampil (dengan tombol **Salin**); tombol **Semua riwayat (N)** membuka daftar lengkap, tiap item dengan tombol Salin / Lengkap / Buka / Hapus dan tombol **Hapus semua**.

## Cara membuat zip untuk store

### Chrome Web Store

Zip isi folder `extension/` (jangan zip folder pembungkusnya), lalu unggah di Chrome Web Store Developer Dashboard.

### Edge Add-ons

Zip yang sama bisa diunggah di Microsoft Edge Add-ons (Partner Center). Edge umumnya menerima paket yang sama untuk Chrome; bila dashboard meminta penyesuaian ikon atau izin, ikuti petunjuk dashboard tersebut.

Kode ini belum diterbitkan ke store mana pun; penerbitan adalah langkah terpisah oleh pemilik proyek.

## Izin dan alasannya

| Izin | Alasan |
| --- | --- |
| `activeTab` | Membaca URL tab aktif saat popup dibuka atau menu konteks diklik, hanya untuk tab itu dan hanya sesaat. |
| `storage` | Menyimpan riwayat ringkasan (maks. 8) dan URL pending dari menu konteks, semuanya di storage lokal browser. |
| `contextMenus` | Menampilkan menu klik kanan "Ringkas halaman ini" dan "Ringkas link ini". |
| `clipboardWrite` | Menyalin tautan pendek ke papan klip secara otomatis setelah berhasil diringkas (tidak membaca isi papan klip). |
| Host `https://rks.biz.id/*` | Satu-satunya tujuan jaringan: memanggil `POST https://rks.biz.id/api/shorten` untuk membuat tautan pendek. |

Tidak ada izin untuk membaca isi semua halaman, tidak ada akses ke data selain URL yang sedang diringkas.

## Pernyataan privasi

- URL yang diringkas dikirim hanya ke `https://rks.biz.id/api/shorten` untuk dibuatkan tautan pendek. Itu satu-satunya permintaan jaringan dari extension.
- Tidak ada analytics, pelacakan, fingerprinting, atau server pihak ketiga.
- Riwayat hanya berada di `chrome.storage.local` pada perangkat pengguna; tidak disinkronkan dan tidak dikirim ke mana pun.
- Extension tidak mengumpulkan data lain: tidak ada nama, email, lokasi, isi halaman, atau riwayat browsing selain URL yang secara sadar diringkas pengguna dari popup/menu konteks.

## Batasan

- Fallback menu konteks: bila browser tidak mengizinkan popup dibuka otomatis dari menu klik kanan, extension membuka tab `https://rks.biz.id/` (URL yang tadi ingin diringkas tidak ikut terbawa ke website; tempel manual di sana). Ini perilaku bawaan keterbatasan API browser, bukan preferensi.
- Batas laju sama dengan website: 20 pembuatan tautan sukses per 10 menit per alamat IP (percobaan gagal tidak menghabiskan kuota). URL yang sudah ada di riwayat extension juga tidak memakan kuota ini karena tidak ada permintaan baru.
- Salin otomatis bergantung pada izin clipboard browser pada popup yang baru dibuka. Kebanyakan browser mengizinkannya segera setelah klik ikon, tetapi bila browser menolak, extension tidak mengklaim tersalin: hasil tetap tampil dan tombol **Salin** manual bisa dipakai.
- Alias mengikuti aturan website: 3-32 karakter huruf/angka/tanda hubung/garis bawah (otomatis disamakan menjadi huruf kecil), dan tidak boleh memakai kata sistem (`api`, `favicon.ico`, `favicon.svg`, `logo-ringkas-lockup.png`, `logo-ringkas-lockup.svg`, `og-image.png`, `report-abuse`, `robots.txt`, `sitemap.xml`).
- Popup tidak bisa membaca URL halaman khusus browser (`chrome://`, `edge://`, `about:`, halaman pengaturan). Tempel tautan secara manual untuk kasus seperti itu.

## Tes

`lib.js` berisi fungsi murni bersama (validasi, format tampil/lengkap, builder payload, parsing respons API) dalam format yang bisa diimpor Node. Tesnya:

```bash
node --test extension/lib.test.mjs
```

Ikon di `icons/` dibuat dari path pita `R` pada `src/components/RingkasLogo.tsx` di website: ubin putih `#ffffff` membulat (radius 22%) dengan pita hitam `#09090b` dan border tipis `#e4e4e7` (terutama di 32/48/128px), dalam ukuran PNG 16/32/48/128.
