# PrivaPDF

[Buka PrivaPDF](https://privapdf.my.id/) · [English](./README.md)

Dengan PrivaPDF, kamu bisa memindai beberapa lembar dokumen, menggabungkannya menjadi satu PDF, lalu menandatangani dan mengunduh salinannya. Semua file diproses di browser. Kamu tidak perlu membuat akun atau mengunggah dokumen ke server.

PrivaPDF memakai React, Vite, dan WebAssembly (WASM). Kode sumbernya menggunakan lisensi **AGPL-3.0-or-later**. Fitur Hapus latar menjalankan model ISNet dari IMG.LY langsung di browser dengan ONNX Runtime Web. Model U²-Net dan ISNet dari rembg menggunakan Apache-2.0. Untuk pengenalan teks, PrivaPDF memakai `tesseract.js` (Apache-2.0) dan data bahasa dari `@tesseract.js-data` (MIT).

## Memilih tampilan dan bahasa

Saat pertama kali membuka situs, kamu akan melihat tampilan aplikasi. Dari menu tiga titik di kanan atas, kamu bisa beralih ke web klasik atau memilih tampilan bawaan untuk browser itu. Untuk langsung membuka tampilan tertentu, gunakan [mode aplikasi](https://privapdf.my.id/app) atau [web klasik](https://privapdf.my.id/web).

Kalau bahasa utama browser kamu bahasa Indonesia, PrivaPDF akan tampil dalam bahasa Indonesia. Untuk bahasa lain, PrivaPDF memakai bahasa Inggris. Kamu bisa mengganti bahasa lewat menu tiga titik. Browser akan mengingat pilihanmu.

Di kolom pencarian, kamu bisa mengetik “gabung PDF” atau “merge PDF” terlepas dari bahasa tampilan. Di beranda aplikasi, pilih **Atur** untuk menyimpan hingga enam alat di Akses cepat.

## 45 alat yang tersedia

| Alat | Yang bisa kamu lakukan |
| --- | --- |
| Gabungkan PDF | Satukan beberapa PDF, atur urutan file atau halaman, dan hapus halaman yang tidak perlu. |
| Pisahkan PDF | Simpan halaman, rentang, atau kelompok halaman sebagai PDF terpisah atau dalam satu ZIP. |
| Hapus halaman | Pilih halaman yang ingin dibuang dari salinan PDF. |
| Susun ulang halaman | Seret halaman ke urutan yang kamu inginkan. |
| Putar halaman | Atur arah setiap halaman secara terpisah. |
| Nomor halaman | Pilih posisi, jenis huruf, nomor awal, dan angka biasa atau Romawi. |
| Tanda air | Tambahkan teks atau gambar di tengah, di posisi pilihanmu, atau berulang di seluruh halaman. Kamu juga bisa memilih font TTF atau OTF. |
| Halaman per lembar | Susun dua atau empat halaman per lembar, atau buat buklet lipat tengah. Rotasi dan potongan tiap halaman tetap berlaku. Untuk buklet, PrivaPDF menambahkan halaman kosong jika perlu agar jumlahnya kelipatan empat. |
| Ubah ukuran halaman | Sesuaikan halaman dengan A4, F4, Letter, atau Legal. Isi tetap utuh dan proporsional. |
| Bagi halaman | Bagi setiap lembar menjadi dua atau empat halaman. Cocok untuk scan buku dan poster. |
| Sisipkan halaman | Tambahkan halaman kosong, kertas bergaris, atau seluruh isi PDF lain di posisi pilihanmu. |
| Header & footer | Tambahkan nama instansi, tanggal cetak, atau label khusus di atas dan bawah halaman. |
| Balik urutan halaman | Mulai dari halaman terakhir dan akhiri dengan halaman pertama. Cocok untuk scan yang terbalik urutannya. |
| Bandingkan PDF | Lihat dua versi berdampingan dan tandai bagian yang berubah pada setiap halaman. |
| Perbaiki PDF | Coba pulihkan PDF yang sulit dibuka dengan membangun ulang struktur file dan tabel referensi. |
| Ekstrak gambar | Ambil gambar yang tertanam di PDF pada resolusi aslinya dan unduh dalam satu ZIP. |
| Info & inspeksi PDF | Periksa versi PDF, ukuran tiap halaman, objek, font, proteksi, dan lampiran. |
| Potong halaman | Atur batas potong tiap halaman atau gunakan batas yang sama untuk semua halaman. |
| Kompres PDF | Pilih Ringan untuk mempertahankan teks. Sedang dan Kuat mengubah halaman menjadi JPEG pada 144 dan 108 dpi. Kedua pilihan ini hanya memulai unduhan jika file baru lebih kecil. |
| Hapus proteksi | Gunakan qpdf untuk membuka PDF dengan kata sandi pengguna atau menghapus batasan pemilik. |
| Lindungi PDF | Buat kata sandi untuk membuka PDF dengan enkripsi AES-256. Kamu juga bisa membuat kata sandi pemilik. |
| Sematkan file | Tambahkan hingga sembilan lampiran dalam format apa pun tanpa menambah halaman PDF. Lampiran lama tetap ada. |
| Ekstrak lampiran | Periksa nama dan ukuran file di dalam PDF. Unduh satu per satu atau sekaligus dalam ZIP. |
| Edit metadata | Ubah judul, penulis, subjek, kata kunci, dan aplikasi pembuat PDF. PrivaPDF menulis ulang XMP, mempertahankan identitas PDF/A, dan membuang informasi revisi lama. |
| Edit teks PDF | Ubah baris teks atau tambahkan teks baru, termasuk dalam mode layar penuh. PrivaPDF memeriksa hasilnya setelah menyimpan. |
| Sensor PDF | Tutupi data pribadi dengan kotak hitam. Halaman yang disensor berubah menjadi gambar 144 dpi. Teks di halaman lain tetap bisa dipilih. |
| Bersihkan PDF | Hapus metadata, lampiran, JavaScript, tindakan otomatis, dan riwayat revisi sebelum membagikan dokumen. |
| PDF ke gambar | Simpan tiap halaman sebagai PNG atau JPEG. Unduh terpisah atau dalam satu ZIP. |
| Scan dokumen | Ambil foto dengan kamera ponsel atau pilih JPG, PNG, WebP, maupun HEIC jika browser mendukungnya. Periksa sudut, perspektif, dan filter tiap halaman sebelum mengunduh satu PDF A4 berisi hingga 10 halaman. |
| OCR hasil scan | Kenali tulisan bahasa Indonesia dan Inggris. Simpan PDF dengan lapisan teks yang bisa dicari dan disalin, atau unduh teks saja sebagai TXT. |
| PDF ke teks, Markdown & HTML | Ekspor teks ke TXT, Markdown, atau HTML. Judul dan subjudul dikenali dari ukuran huruf. |
| Teks & Markdown ke PDF | Ketik, tempel, atau buka teks dan Markdown. Atur kertas dan periksa pratinjau sebelum mengunduh. |
| PDF hitam putih | Ubah halaman menjadi gambar abu-abu atau hitam putih kontras tinggi untuk dicetak. Teks pada hasilnya tidak bisa dipilih langsung. |
| PDF menjadi PDF gambar | Ubah setiap halaman menjadi gambar dengan DPI pilihan dan simpan dalam satu PDF. OCR masih bisa membaca teksnya. Gunakan Sensor PDF untuk menghapus informasi pribadi. |
| Penanda buku & daftar isi | Tambah, ubah, atau hapus penanda buku dan subjudul yang mengarah ke halaman tertentu. |
| Sorot & anotasi | Sorot teks, beri garis bawah, coret, gambar kotak, atau tempel catatan langsung di halaman. |
| Periksa tanda tangan digital | Periksa kecocokan tanda tangan PKCS#7/CMS dengan versi PDF yang ditandatangani dan lihat informasi sertifikat. Pemeriksaan lokal ini tidak memvalidasi rantai kepercayaan, pencabutan sertifikat, atau waktu penandatanganan. |
| Tanda tangan / stempel | Buat tanda tangan dengan jari atau mouse, atau pilih PNG atau JPG. Tempatkan di halaman pilihanmu. Ini tanda tangan visual, tanpa sertifikat digital. |
| Isi formulir | Isi kolom teks, kotak centang, dan daftar pilihan pada AcroForm. Periksa pratinjau sebelum mengunduh. |
| Ratakan formulir | Jadikan isian dan anotasi bagian dari halaman. Anotasi tanpa tampilan yang tidak bisa diratakan akan dibuang. Tautan tetap ada. Buka proteksi PDF terlebih dahulu jika terkunci. |
| Gambar ke PDF | Simpan satu PNG atau JPEG sebagai PDF. |
| Olah gambar | Kompres, ubah ukuran, atau konversi beberapa gambar PNG, JPEG, dan WebP sekaligus. File baru tidak menyertakan data EXIF seperti lokasi dan informasi kamera. |
| Tanda air gambar | Tambahkan teks atau logo ke foto PNG, JPEG, atau WebP. Pilihannya sama dengan tanda air PDF. Beberapa hasil dikemas dalam ZIP. |
| Hapus latar | Gunakan salah satu dari empat model AI atau hapus satu warna latar. Simpan PNG transparan atau pilih warna baru, misalnya merah atau biru untuk pas foto. |
| Office ke PDF | Ubah DOCX, DOC, XLSX, XLS, PPTX, PPT, ODT, ODS, ODP, RTF, CSV, atau HTML menjadi PDF. |

**Batas ukuran.** Sebagian besar alat menerima hingga 50 MB per file. Untuk alat yang mendukung banyak file, batasnya 10 file dengan total 120 MB per sesi. Hitungan ini mencakup file yang ditambahkan belakangan maupun PDF utama saat menyematkan lampiran. Ekstrak lampiran bisa membuka satu PDF hingga 120 MB. Ukuran total lampiran setelah diekstrak juga dibatasi 120 MB.

Jika kamu menyeret beberapa file ke alat yang hanya menerima satu file, PrivaPDF memakai file pertama yang formatnya sesuai. Di layar sentuh, tahan kartu atau baris sekitar 0,25 detik sebelum menyeretnya. Jika langsung digeser, halaman akan bergulir. Dengan mouse, kamu bisa langsung menyeretnya.

## Menjalankan PrivaPDF di komputer sendiri

Siapkan npm dan Node.js `^20.19.0` atau `>=22.12.0` sesuai persyaratan Vite 8.

```bash
git clone https://github.com/wannet2213/privapdf.git privapdf
cd privapdf
npm ci
npm run dev
```

Buka [localhost:5173](http://localhost:5173). Sebagian besar alat sudah bisa dipakai. Untuk mencoba Office ke PDF, OCR, atau Hapus latar dengan AI sebelum build pertama, jalankan perintah di bawah sesuai kebutuhan, lalu mulai ulang server pengembangan.

Setiap kali kamu menjalankan `npm run build`, npm menjalankan `setup:office`, `setup:ocr`, `setup:models`, dan `setup:imgly` secara berurutan sebelum TypeScript dan Vite. Build pertama membutuhkan koneksi internet untuk mengunduh model AI. Build berikutnya memakai kembali aset yang sudah tersedia.

### Office ke PDF

```bash
npm run setup:office
```

Skrip menyiapkan delapan thread untuk LibreOffice, mengatur pemrosesan gambar, dan memperpanjang waktu tunggu awal dari 2 menit menjadi 10 menit. File yang sudah ada di `public/wasm/office/` diperbarui sesuai kebutuhan, termasuk salinan gzip (`.gz`) dan Brotli (`.br`). Dari ukuran awal 237 MB, unduhannya menjadi sekitar 75 MB dengan gzip atau 50 MB dengan Brotli.

Mulai ulang server pengembangan. Saat kamu memilih file, browser mulai memuat LibreOffice. PrivaPDF memakai mesin yang sama untuk mengonversi file itu, lalu menutupnya setelah selesai. Jika proses macet saat membuka dokumen atau menyimpan PDF, PrivaPDF mencoba lagi secara otomatis dari file asli.

### Hapus latar dengan AI

```bash
npm run setup:models   # u2netp (Apache-2.0, ±4 MB) + runtime ONNX → public/models/bg/ (±40 MB)
npm run setup:imgly    # aset @imgly/background-removal-data (AGPL-3.0) → public/imgly/ (±330 MB, 3 varian ISNet)
```

| Pilihan | Model | Perkiraan unduhan |
| --- | --- | --- |
| Maksimal | imgly ISNet fp32 | 168 MB |
| Seimbang (bawaan) | imgly ISNet fp16 | 84 MB |
| Ringan | imgly ISNet quint8 | 42 MB |
| Cepat | u2netp melalui `onnxruntime-web` | 4 MB |

Saat pertama kali menghapus latar dengan AI, browser mengunduh model yang kamu pilih dan satu versi ONNX. Ukurannya sekitar 11 MB untuk `ort-wasm-simd-threaded.wasm` atau 22 MB jika memakai WebGPU. Browser bisa memakai kembali file tersebut melalui Cache API. Pilihan **Satu warna** tetap bisa dipakai tanpa model AI.

### OCR bahasa Indonesia dan Inggris

```bash
npm run setup:ocr      # tesseract.js + data bahasa Indonesia & Inggris → public/tesseract/
```

Skrip menyalin sekitar 16 MB dari `node_modules` tanpa unduhan tambahan. Isinya mencakup worker, tiga versi WASM LSTM, serta data bahasa `best_int`. Browser hanya mengunduh satu versi WASM (sekitar 3,9 MB), data bahasa Indonesia (1,2 MB), dan Inggris (2,9 MB). Totalnya sekitar 8 MB saat pertama digunakan. Tesseract menyimpan data bahasa di IndexedDB.

Setiap build menyalin ulang file OCR dari paket yang terpasang agar versi worker dan berkas inti tetap sesuai dengan `tesseract.js`.

## Memasang PrivaPDF di server

Hasil `npm run build` berupa situs statis di `dist/`. Kamu bisa menyajikannya tanpa server aplikasi atau basis data. Apa pun pilihan hostingnya, periksa tiga hal berikut.

1. **Header untuk Office ke PDF.** Kirim `Cross-Origin-Opener-Policy: same-origin` dan `Cross-Origin-Embedder-Policy: require-corp`. LibreOffice memerlukan `SharedArrayBuffer` yang bergantung pada kedua header ini.
2. **Alamat halaman.** Sajikan `/tools/merge` dari `tools/merge.html` dan gunakan pola yang sama untuk rute lain. Halaman dan aset yang tidak ada harus mengembalikan HTTP 404. Jika memungkinkan, kirim `Cache-Control: no-cache` untuk HTML.
3. **Tipe file.** Sajikan `.wasm` sebagai `application/wasm`. Pastikan tidak ada berkas sumber `.ts` di hasil build.

Build menghasilkan `sitemap.xml`, `robots.txt`, dan halaman HTML dalam dua bahasa. Rute tanpa awalan bahasa mengikuti pilihan yang tersimpan atau bahasa browser. Tautan berawalan `/en`, seperti `/en/web/tools/merge`, selalu terbuka dalam bahasa Inggris. Alamat kanonis dan sitemap memakai `https://privapdf.my.id`. Untuk domain sendiri, jalankan `VITE_SITE_URL=https://pdf.example.com npm run build`.

Setelah situs produksi tersedia, kirim alamat sitemap ke Google Search Console, misalnya `https://privapdf.my.id/sitemap.xml`. Gunakan URL Inspection untuk memeriksa beranda dan halaman alat yang paling sering dipakai.

### 1. Server bawaan

```bash
npm run build
npm run serve                  # mendengarkan di http://0.0.0.0:8080
PORT=9000 npm run serve        # port lain
HOST=127.0.0.1 npm run serve   # hanya lokal
```

Skrip `scripts/serve-dist.mjs` berjalan tanpa dependensi tambahan. Server ini mengirim header keamanan dan COOP/COEP, menangani URL tanpa ekstensi serta respons 404, dan mengatur tipe MIME untuk WASM. Aset dengan hash memakai `immutable`, sementara `index.html` memakai `no-cache`. Jika browser mendukungnya, server memilih Brotli, kemudian gzip, lalu file asli.

Server bawaan menggunakan HTTP. Untuk akses publik, pasang HTTPS melalui reverse proxy atau Cloudflare Tunnel. Office ke PDF hanya berjalan melalui HTTPS atau `localhost`.

Untuk menjalankannya sebagai layanan systemd, salin [contoh unit](./systemd/privapdf.service) ke `/etc/systemd/system/`. Sesuaikan `WorkingDirectory`, `ExecStart`, dan `PORT` sebelum menjalankan perintah berikut.

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now privapdf
```

Setelah memperbarui kode, jalankan `npm run build && sudo systemctl restart privapdf`. Server langsung membaca `dist/` dari disk. File pendukung di `public/` tetap ada setelah `git pull`.

Jika proxy atau tunnel berjalan di komputer yang sama, atur `HOST=127.0.0.1` agar port hanya terbuka secara lokal. Arahkan proxy ke `http://127.0.0.1:<PORT>`. Server bawaan sudah mengirim header keamanan, jadi pastikan proxy tidak menggandakan COOP/COEP. Header ganda bisa membuat browser menolaknya.

### 2. nginx atau Caddy di VPS

Buat build lalu salin isi `dist/` ke server, misalnya ke `/var/www/privapdf`. Periksa direktori tujuan sebelum menjalankan `rsync --delete` karena file di tujuan yang tidak ada di sumber akan ikut terhapus.

```bash
npm run build
rsync -a --delete dist/ user@server:/var/www/privapdf/
```

Contoh konfigurasi nginx untuk `/etc/nginx/conf.d/privapdf.conf`

```nginx
server {
    listen 80;
    server_name contoh-domain-anda.com;      # ganti dengan domainmu
    root /var/www/privapdf;
    index index.html;

    add_header Cross-Origin-Opener-Policy same-origin always;
    add_header Cross-Origin-Embedder-Policy require-corp always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header X-Frame-Options DENY always;
    add_header Permissions-Policy "camera=(self), microphone=(), geolocation=()" always;

    gzip_static on;                          # menyajikan .gz hasil setup:office

    location / {
        try_files $uri $uri.html $uri/ =404;
        expires epoch;                       # Cache-Control: no-cache
    }

    location ~ ^/(assets|wasm|models|imgly|tesseract)/ {
        try_files $uri =404;                 # aset hilang → 404, bukan index.html
    }
}
```

Contoh konfigurasi Caddy di `Caddyfile`

```caddyfile
contoh-domain-anda.com {
    root * /var/www/privapdf
    @page not path /assets/* /wasm/* /models/* /imgly/* /tesseract/*
    try_files @page {path} {path}.html       # rute atau aset yang hilang tetap 404
    header {
        Cross-Origin-Opener-Policy same-origin
        Cross-Origin-Embedder-Policy require-corp
        X-Content-Type-Options nosniff
        Referrer-Policy strict-origin-when-cross-origin
        X-Frame-Options DENY
        Permissions-Policy "camera=(self), microphone=(), geolocation=()"
    }
    file_server {
        precompressed gzip br
    }
}
```

Caddy mengurus HTTPS secara otomatis. Untuk nginx, pasang sertifikat TLS, misalnya dengan Certbot. Jika tersedia, aktifkan `brotli_static on;` pada nginx atau `precompressed br` pada Caddy agar unduhan Office sekitar 50 MB dengan Brotli, dibandingkan 75 MB dengan gzip.

### 3. Cloudflare Pages, Vercel, atau Netlify

Repositori ini menyertakan `public/_headers` dan `vercel.json` untuk COOP/COEP dan header keamanan lain. Atur perintah build ke `npm run build` dan direktori hasil ke `dist`. Pastikan layanan hosting bisa menyajikan halaman HTML tanpa ekstensi di URL.

Jika layanan hosting mendukung cache build, simpan `public/models/` dan `public/imgly/` agar model AI tidak diunduh ulang setiap kali situs diterbitkan.

Jika layanan hosting membatasi ukuran tiap file hingga 25 MB, sebagian berkas LibreOffice tidak akan muat. Untuk menerbitkan situs tanpa Office, kecualikan folder `dist/wasm/office/` saat mengunggah hasil build.

Office ke PDF tidak tersedia pada instalasi tersebut. Alat lain tetap berjalan selama file pendukungnya tersedia. Untuk menyajikan aset Office dari server terpisah, kamu juga perlu menyesuaikan kode pemuatnya.

### Kebutuhan tiap fitur

| Fitur | Yang perlu tersedia di server atau perangkat |
| --- | --- |
| 26 alat PDF dan gambar, termasuk kedua alat lampiran | Hosting statis biasa sudah cukup. |
| Scan dokumen | Hosting statis biasa. Kamera perangkat membuka aplikasi kamera bawaan di ponsel yang mendukungnya. |
| OCR hasil scan | Sajikan folder `dist/tesseract/` yang dihasilkan saat build. Tidak perlu header khusus. |
| Hapus latar dengan AI | Sajikan file model dan ONNX. Cache API memerlukan koneksi aman. Jika penyimpanan tidak tersedia, browser mungkin mengunduh ulang model setiap sesi. |
| Office ke PDF | Sajikan WASM melalui HTTPS atau localhost dengan header COOP/COEP. Buka langsung di Chrome, Edge, atau Firefox versi baru. Pratinjau dalam aplikasi lain dan WebView tidak didukung. |

### Pemeriksaan build dan situs

`npm run build` menjalankan `scripts/check-dist.mjs`. Pemeriksaan ini mencari file `.ts` atau `.tsx` mentah di `dist/`, referensi ke `assets/*.ts`, URL `data:` yang masuk ke `new Worker(<var>)`, dan berkas worker yang hilang. Kesalahan seperti ini pernah lolos pemeriksaan TypeScript dan pengujian lokal, tetapi membuat worker gagal di produksi. Jalankan `npm run check:dist` jika hanya ingin memeriksa hasil build yang sudah ada.

Setelah memasang situs, ganti domain pada contoh berikut dan periksa respons server.

```bash
curl -sI https://domain-anda.com/ | grep -i cross-origin                 # COOP/COEP tampil
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' \
  https://domain-anda.com/wasm/office/soffice.wasm                       # 200 application/wasm
curl -s -o /dev/null -w '%{http_code}\n' \
  https://domain-anda.com/assets/tidak-ada.js                            # 404 (bukan 200)
curl -s -o /dev/null -w '%{http_code}\n' \
  https://domain-anda.com/tesseract/worker.min.js                        # 200 bila OCR dipasang
curl -s https://domain-anda.com/ | grep -c googleapis                    # harus 0
```

## Pengembangan

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan dengan COOP/COEP. |
| `npm run serve` | Menyajikan isi `dist/` di satu port. |
| `npm run setup:office` | Menyalin LibreOffice WASM, memperpanjang waktu tunggu, dan membuat salinan gzip serta Brotli. |
| `npm run setup:models` | Mengunduh u2netp dan ONNX. |
| `npm run setup:imgly` | Mengunduh model imgly. Skrip memeriksa SHA-256 manifes dan tiap potongan file sebelum menyimpannya. Saat memperbarui versi, tinjau manifes baru lalu perbarui `MANIFEST_SHA256`. |
| `npm run setup:ocr` | Menyalin Tesseract dan data bahasa. |
| `npm run check` | Memeriksa tipe TypeScript. |
| `npm run check:dist` | Memeriksa hasil build tanpa membuat build baru. |
| `npm test` | Menjalankan seluruh tes Vitest. |
| `npm run build` | Menyiapkan Office, OCR, dan model AI, lalu membuat dan memeriksa build produksi di `dist/`. |
| `npm audit` | Memeriksa kerentanan dependensi. |

Sebelum melakukan push, jalankan `npm run check`, `npm test`, dan `npm audit`. Pastikan semua tes lulus dan audit melaporkan nol kerentanan.

Jika kamu menggunakan tunnel atau domain sendiri, tambahkan nama host ke `VITE_ALLOWED_HOSTS`. Pisahkan beberapa nama dengan koma. Contoh untuk satu domain adalah `VITE_ALLOWED_HOSTS=dev.domainku.com npm run dev`. Hindari `allowedHosts: true` karena Vite memeriksa header `Host` untuk mencegah DNS rebinding.

Saat membuat worker, tulis `new URL(...)` langsung di dalam `new Worker(...)`. Jika URL disimpan dalam variabel lebih dulu, Vite bisa menyalin file TypeScript mentah sebagai aset biasa. Worker itu kemudian gagal dimuat di produksi.

```ts
// benar — Vite membundelnya jadi chunk worker ter-hash
new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

// salah — Vite memperlakukannya sebagai aset biasa; .ts mentah ikut ke dist
const url = new URL('./worker.ts', import.meta.url);
new Worker(url, { type: 'module' });
```

### File yang perlu disiapkan setelah menyalin repositori

| Lokasi | Isi | Perintah |
| --- | --- | --- |
| `public/wasm/office/` | LibreOffice WASM sekitar 237 MB beserta salinan gzip dan Brotli. Sebagian file melebihi batas 100 MB untuk file di GitHub. | `npm run setup:office` |
| `public/models/bg/` | u2netp dan ONNX, sekitar 40 MB | `npm run setup:models` |
| `public/imgly/` | Tiga varian ISNet, sekitar 330 MB | `npm run setup:imgly` |
| `public/tesseract/` | Tesseract dan data bahasa, sekitar 16 MB | `npm run setup:ocr` |
| `dist/` | Situs siap dipasang | `npm run build` |

## Privasi dan keamanan

PrivaPDF memproses dokumen dan kata sandi di memori tab browser. Aplikasi tidak mengumpulkan telemetri atau mengirim file ke server. PrivaPDF membersihkan sesi alat PDF saat kamu berpindah alat atau saat browser mengirim `pagehide` atau `beforeunload`. Browser dan sistem operasi tidak menjamin setiap salinan di memori langsung terhapus. Untuk dokumen yang memerlukan kontrol pencegahan kebocoran data (DLP) atau penghapusan forensik, ikuti prosedur keamanan organisasi.

Pemindai menyimpan draf sementara di IndexedDB agar foto bisa dipulihkan jika tab dimuat ulang. Draf dihapus saat kamu meninggalkan pemindai atau ketika browser memberi tahu bahwa sesi berakhir. Jika browser berhenti mendadak, draf yang tertinggal kedaluwarsa setelah 24 jam dan akan dibersihkan ketika kamu kembali membuka pemindai setelah masa itu lewat.

Browser juga menyimpan pilihan tampilan, daftar Akses cepat, dan file pendukung alat. File yang sudah diunduh tetap ada di perangkat sampai kamu menghapusnya. Buka lampiran hanya jika kamu percaya pada sumbernya.

[Laporan audit keamanan](./SECURITY-AUDIT.md) mencakup versi pada tanggal audit. Perubahan setelah tanggal itu belum diperiksa dalam laporan tersebut.

### Apa yang berubah di dalam PDF?

- **Edit teks PDF** mengganti operator teks asli dengan `TJ` kosong selebar teks lama agar tulisan lain tetap di tempatnya. PrivaPDF mencoba memakai kembali font, ukuran, warna, sudut, dan ketebalan asli. Nama font, `FontDescriptor`, serta mode gambar garis tepi (*stroke*) membantu mengenali huruf tebal atau miring. Teks pengganti di `/ActualText`, `/Alt`, dan `/E` serta elemen struktur terkait ikut dibersihkan. qpdf menulis ulang dokumen, lalu PDF.js memeriksa hasilnya.
- **Sensor PDF** membuat ulang halaman yang kamu tandai sebagai gambar. PrivaPDF membuang anotasi, tautan, formulir, penanda buku, dan metadata dari dokumen hasil karena bagian tersebut bisa menyimpan informasi yang ingin kamu tutupi. qpdf membuang sumber daya bersama yang tidak lagi dipakai.
- **Bersihkan PDF** menghapus informasi dokumen, XMP, `PieceInfo`, lampiran termasuk yang dirujuk komentar atau struktur, paket XFA, JavaScript dalam Rendition, 3D, dan RichMedia, serta tindakan otomatis. qpdf menulis ulang file untuk membuang revisi lama. Isi halaman, tautan, formulir biasa, dan penanda buku tetap ada. PrivaPDF menolak formulir XFA dinamis karena menghapus XFA juga akan menghapus isi formulir.

## Mengatasi masalah

### File dan hasil scan

- **File ditolak.** Periksa format, ekstensi, dan ukurannya. PrivaPDF membandingkan penanda awal file dengan format yang diharapkan. Untuk Excel, gunakan ekstensi `.xls` atau `.xlsx`. Jika nama file tidak punya ekstensi dan browser tidak memberi tahu tipe MIME, PrivaPDF tidak bisa mengenalinya.
- **Foto belum muncul.** Konfirmasi foto di kamera bawaan. Setelah foto masuk ke daftar, kamu bisa memeriksa penanda di **Atur sudut**. Kalau koreksi otomatis gagal, foto asli tetap ada di sesi. PrivaPDF membuang lokasi dari JPEG dan memakai resolusi sumber untuk koreksi serta filter selama perangkat dan browser mampu memprosesnya.
- **Halaman sulit dipindahkan di ponsel.** Tahan kartu sekitar seperempat detik sampai terlihat terangkat, lalu seret.
- **OCR gagal dimuat.** Jalankan `npm run build` dan pastikan server menyajikan isi `dist/tesseract/`. Jika teks keliru, periksa apakah foto buram, miring, atau terlalu kecil. OCR mengenali bahasa Indonesia dan Inggris.
- **OCR melewati halaman.** PrivaPDF melewati halaman yang sudah berisi setidaknya 100 karakter selain spasi agar teks tidak muncul dua kali.

### Hasil PDF

- **Anotasi berbeda dari pratinjau biasa.** Kompresi Sedang dan Kuat, PDF ke gambar, serta Sensor PDF mengikuti tampilan cetak. Hanya anotasi dengan penanda `Print` yang ikut, termasuk anotasi khusus cetak. Cara ini memungkinkan proses berlanjut saat tab tidak aktif. Pratinjau sensor memakai tampilan cetak yang sama.
- **Tidak ada unduhan setelah kompresi.** Jika hasil Sedang atau Kuat sama besar atau lebih besar dari file asli, coba Ringan. Ini sering terjadi pada PDF berisi teks atau grafik vektor.
- **Jenis huruf berubah setelah diedit.** Font di PDF sering hanya memuat huruf yang dipakai di dokumen asli. Untuk huruf yang hilang, PrivaPDF mencoba Helvetica, Times, atau Courier dengan gaya serupa berdasarkan nama font, `/FontWeight`, `ForceBold`, dan `Italic`. Karakter di luar WinAnsi bisa berubah menjadi `?`.
- **Tulisan di hasil scan tidak bisa diedit.** Baris yang bisa dipilih mungkin berasal dari lapisan OCR. Mengubahnya tidak mengubah tulisan pada foto. Gunakan Sensor PDF untuk menutupi data pribadi.
- **Teks lama masih terbaca atau teks di sekitarnya ikut berubah.** PDF.js memeriksa hasil setelah penyimpanan. Periksa halaman yang disebutkan, terutama jika teks berada di dalam Form XObject atau satu operator mencakup beberapa baris. Untuk data sensitif, gunakan Sensor PDF.
- **Halaman terlalu besar untuk dijadikan gambar.** Pilih resolusi Standar (1x) atau Tinggi (2x) agar ukuran gambar tidak melebihi batas kanvas browser.
- **Formulir tidak menampilkan kolom.** Pastikan PDF berisi AcroForm. Untuk halaman biasa, gunakan Edit teks PDF atau Tanda tangan / stempel. Gunakan Ratakan formulir jika ingin menyatukan anotasi dengan halaman.

### Server dan browser

- **Office ke PDF menampilkan pesan `SharedArrayBuffer` atau `crossOriginIsolated`.** Buka situs langsung di browser melalui HTTPS atau `localhost`. Periksa apakah server mengirim COOP dan COEP masing-masing satu kali.
- **Konversi Office lambat atau gagal.** Jalankan `npm run setup:office` dan mulai ulang server pengembangan. Unduhan pertama dimulai begitu kamu memilih file. Dengan Brotli, browser mengunduh sekitar 50 MB lalu mengompilasi WASM. Batas waktu konversi 10 menit.
- **Proses terhenti.** Setelah sekitar 20 detik tanpa kemajuan, periksa petunjuk di baris status. Jika masih terhenti, muat ulang halaman dan coba lagi.
- **Build gagal di `scripts/check-dist.mjs` atau server mengirim `.ts` sebagai `video/mp2t`.** Periksa cara membuat worker di bagian Pengembangan. Perbaiki referensi ke berkas TypeScript mentah lalu buat build baru sebelum memasangnya di server.
- **“Blocked request. This host is not allowed”.** Mulai ulang server dengan `VITE_ALLOWED_HOSTS=domainmu npm run dev`.
- **Tautan langsung menghasilkan 404.** Periksa apakah file HTML untuk rute itu tersedia di `dist/`. Untuk nginx, periksa aturan `try_files $uri $uri.html $uri/ =404`.
- **Tampilan lama masih muncul.** Server bawaan dan konfigurasi di atas mengembalikan 404 untuk aset lama yang sudah dihapus. Jika browser masih memakai versi lama, batalkan pendaftaran service worker lalu muat ulang halaman.
