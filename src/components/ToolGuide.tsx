import { Link } from 'react-router-dom';
import { tr } from '../lib/i18n';
import { tools } from '../tools/registry';

export const guides: Record<string, { steps: string[]; detail: string; related: string[] }> = {
  'extract-text': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Pilih format lalu unduh teksnya.', 'Choose a format and download the text.')],
    detail: tr('Untuk scan tanpa lapisan teks, jalankan OCR dahulu.', 'Run OCR first for scans without selectable text.'),
    related: ['ocr', 'text-to-pdf', 'edit-text'],
  },
  'text-to-pdf': {
    steps: [tr('Ketik, tempel, atau buka file teks.', 'Type, paste, or open a text file.'), tr('Pilih format, ukuran huruf, dan kertas.', 'Choose the format, type size, and paper.'), tr('Simpan PDF.', 'Save the PDF.')],
    detail: tr('Markdown mendukung judul, daftar, kutipan, serta teks tebal dan miring. Gambar eksternal tidak dimuat.', 'Markdown supports headings, lists, quotes, bold and italics. External images are never fetched.'),
    related: ['extract-text', 'office-to-pdf', 'header-footer'],
  },
  'grayscale': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Pilih mode warna dan ketajaman cetak.', 'Choose a color mode and print resolution.'), tr('Simpan PDF.', 'Save the PDF.')],
    detail: tr('Hasil berupa PDF gambar. Pada mode hitam putih, naikkan ambang untuk mempergelap cetakan.', 'This produces an image-only PDF. In black and white mode, raise the threshold for a darker print.'),
    related: ['flatten-image', 'compress', 'ocr'],
  },
  'flatten-image': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Pilih DPI, lalu unduh PDF baru.', 'Choose the DPI and download a new PDF.')],
    detail: tr('Teks tidak bisa dipilih langsung, tetapi masih bisa dibaca dengan OCR. Ini bukan cara untuk menyensor data.', 'Text cannot be selected directly, but OCR can still read it. Use redaction for sensitive data.'),
    related: ['pdf-to-image', 'grayscale', 'redact'],
  },
  'bookmarks': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Isi judul dan halaman tujuan. Gunakan panah untuk membuat subjudul.', 'Enter titles and page numbers. Use the arrows to nest entries.'), tr('Simpan PDF.', 'Save the PDF.')],
    detail: tr('Daftar isi muncul di panel navigasi pembaca PDF tanpa menambah halaman cetak.', 'The outline appears in the PDF reader’s navigation panel without adding printed pages.'),
    related: ['page-numbers', 'reorder-pages', 'metadata'],
  },
  'annotate': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Pilih alat lalu seret di halaman. Untuk catatan, ketik isi lalu ketuk lokasinya.', 'Choose a tool and drag on the page. For a note, enter the text and tap its location.'), tr('Simpan PDF.', 'Save the PDF.')],
    detail: tr('Anotasi tidak menghapus teks asli. Gunakan Sensor PDF untuk data pribadi.', 'Annotations leave the text intact. Use Redact PDF to remove private content.'),
    related: ['edit-text', 'redact', 'compare'],
  },
  'verify-signature': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Lihat kecocokan tanda tangan dan versi dokumen yang dicakup.', 'Review each signature and the document revision it covers.')],
    detail: tr('Pemeriksaan lokal tidak memvalidasi rantai kepercayaan atau pencabutan sertifikat.', 'This local check does not validate certificate trust chains or revocation.'),
    related: ['sign', 'pdf-info', 'compare'],
  },
  'resize': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Pilih ukuran kertas dan orientasi.', 'Choose a paper size and orientation.'), tr('Unduh hasilnya.', 'Download the result.')],
    detail: tr('Ruang yang tersisa menjadi margin putih di kedua sisi.', 'Any extra space becomes equal white margins.'),
    related: ['crop', 'split-page', 'n-up'],
  },
  'split-page': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Pilih potongan kiri–kanan, atas–bawah, atau empat bagian.', 'Choose left and right, top and bottom, or four quarters.'), tr('Unduh hasilnya.', 'Download the result.')],
    detail: tr('Potongan mengikuti arah baca. Bagian di luar batas tetap ada di dalam file. Gunakan Sensor PDF untuk menghapus data pribadi.', 'Tiles follow reading order. Content outside each tile remains in the file. Use Redact PDF to remove sensitive data.'),
    related: ['resize', 'split', 'n-up'],
  },
  'insert-pages': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Pilih jenis sisipan dan nomor halaman baru.', 'Choose what to insert and where the new pages should start.'), tr('Unduh hasilnya.', 'Download the result.')],
    detail: tr('Halaman baru mengikuti ukuran halaman di posisi itu. PDF sisipan tetap memakai ukuran aslinya.', 'New sheets match the page at that position. An inserted PDF keeps its own page sizes.'),
    related: ['merge', 'attach-files', 'reorder-pages'],
  },
  'header-footer': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Isi teks atas atau bawah, lalu pilih posisi dan ukuran huruf.', 'Enter a header or footer, then choose alignment and font size.'), tr('Unduh hasilnya.', 'Download the result.')],
    detail: tr('Teks ditambahkan di atas isi halaman. Pastikan margin dokumen cukup lebar.', 'Text is placed over the page. Check that the margins have enough space.'),
    related: ['page-numbers', 'watermark', 'edit-text'],
  },
  'reverse': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Periksa jumlah halaman.', 'Check the page count.'), tr('Unduh hasilnya.', 'Download the result.')],
    detail: tr('Urutan berubah, tetapi arah tiap halaman tetap sama.', 'Each page keeps its original orientation.'),
    related: ['reorder-pages', 'rotate', 'scan-document'],
  },
  'compare': {
    steps: [tr('Pilih PDF asli lalu versi revisi.', 'Choose the original PDF, then the revision.'), tr('Pindah halaman atau aktifkan sorotan.', 'Browse pages or turn on highlights.')],
    detail: tr('Sorotan menunjukkan perbedaan piksel, termasuk perubahan posisi dan tampilan huruf.', 'Highlights show pixel differences, including changes in position and type.'),
    related: ['pdf-info', 'extract-text', 'edit-text'],
  },
  'repair': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Jalankan perbaikan dengan qpdf.', 'Run the repair with qpdf.'), tr('Unduh hasilnya.', 'Download the result.')],
    detail: tr('Periksa halaman setelah mengunduh. Data yang sudah hilang tidak selalu bisa dipulihkan.', 'Review the downloaded pages. Missing data may be unrecoverable.'),
    related: ['pdf-info', 'compare', 'compress'],
  },
  'extract-images': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Mulai ekstraksi gambar.', 'Start extracting images.'), tr('Unduh hasilnya.', 'Download the result.')],
    detail: tr('Gambar raster disimpan sebagai PNG. Teks dan ilustrasi vektor tidak ikut.', 'Raster images are saved as PNGs. Text and vector paths are excluded.'),
    related: ['pdf-to-image', 'extract-attachments', 'image-toolkit'],
  },
  'pdf-info': {
    steps: [tr('Pilih PDF.', 'Choose a PDF.'), tr('Lihat ringkasan teknis.', 'Review the technical summary.')],
    detail: tr('Ukuran halaman mengikuti area yang terlihat setelah pemotongan dan rotasi.', 'Page sizes reflect the visible area after cropping and rotation.'),
    related: ['metadata', 'extract-attachments', 'repair'],
  },
  'attach-files': {
    steps: [
      tr('Pilih PDF utama.', 'Choose the main PDF.'),
      tr('Tambahkan hingga 9 file dari perangkatmu.', 'Add up to 9 files from your device.'),
      tr('Periksa daftar lampiran, lalu unduh PDF baru.', 'Review the attachments and download the new PDF.'),
    ],
    detail: tr('Lampiran tersimpan di dalam PDF tanpa menambah halaman. Gunakan Ekstrak lampiran untuk mengambilnya kembali. Batasnya 50 MB per file dan 120 MB untuk semua file, termasuk PDF utama.', 'Attachments stay inside the PDF without adding pages. Use Extract attachments to get them back. Each file can be up to 50 MB, with a 120 MB total including the main PDF.'),
    related: ['extract-attachments', 'protect', 'sanitize'],
  },
  'extract-attachments': {
    steps: [
      tr('Pilih PDF hingga 120 MB.', 'Choose a PDF up to 120 MB.'),
      tr('Periksa nama dan ukuran tiap lampiran.', 'Check each attachment\'s name and size.'),
      tr('Unduh lampiran satu per satu atau sekaligus dalam ZIP.', 'Download individual attachments or save them all in a ZIP file.'),
    ],
    detail: tr('Setelah diekstrak, ukuran semua lampiran tidak boleh melebihi 120 MB. Buka lampiran hanya jika kamu percaya pada sumbernya.', 'The extracted files can total up to 120 MB. Only open attachments from sources you trust.'),
    related: ['attach-files', 'sanitize', 'extract-text'],
  },
  merge: {
    steps: [
      tr('Pilih dua atau lebih file PDF.', 'Choose two or more PDF files.'),
      tr('Atur urutan file atau halaman. Hapus halaman yang tidak diperlukan.', 'Put the files or pages in order and remove any pages you don\'t need.'),
      tr('Pilih Gabungkan untuk mengunduh satu PDF.', 'Select Merge to download a single PDF.'),
    ],
    detail: tr('Misalnya, kamu bisa menyatukan beberapa hasil scan dalam satu PDF. Pilih hingga 10 file, masing-masing maksimal 50 MB, dengan ukuran total hingga 120 MB.', 'You can combine up to 10 files, such as scans of separate pages. Each file can be up to 50 MB, with a combined limit of 120 MB.'),
    related: ['reorder-pages', 'split', 'compress'],
  },
  compress: {
    steps: [
      tr('Pilih PDF yang ingin diperkecil.', 'Choose the PDF you want to shrink.'),
      tr('Pilih Ringan agar teks tetap bisa dipilih. Untuk hasil scan, coba Sedang atau Kuat.', 'Choose Light to keep text selectable. For scans, try Medium or Strong.'),
      tr('Pilih Kompres PDF. Untuk Sedang dan Kuat, unduhan hanya dimulai jika ukuran file berkurang.', 'Select Compress PDF. With Medium and Strong, the download starts only if the file gets smaller.'),
    ],
    detail: tr('Pilihan Sedang dan Kuat mengubah setiap halaman menjadi gambar. Kalau PDF berisi teks atau formulir, coba Ringan dulu. Besarnya penghematan bergantung pada isi PDF.', 'Medium and Strong turn each page into an image. Try Light first if your PDF contains text or forms. How much space you save depends on what\'s in the file.'),
    related: ['merge', 'split', 'ocr'],
  },
  split: {
    steps: [
      tr('Pilih PDF yang ingin dipisahkan.', 'Choose the PDF you want to split.'),
      tr('Pilih halaman satu per satu, masukkan rentang seperti 2-5, atau kelompokkan beberapa halaman.', 'Select individual pages, enter a range like 2-5, or group pages together.'),
      tr('Unduh PDF secara terpisah atau simpan semuanya dalam satu ZIP.', 'Download the PDFs separately or together in one ZIP file.'),
    ],
    detail: tr('Kalau kamu hanya ingin membagikan satu bab, masukkan rentang halamannya. PDF asli tetap utuh di perangkatmu.', 'To share just one chapter, enter its page range. The original PDF stays intact on your device.'),
    related: ['delete-pages', 'merge', 'reorder-pages'],
  },
  sign: {
    steps: [
      tr('Pilih PDF yang perlu ditandatangani.', 'Choose the PDF you need to sign.'),
      tr('Buat tanda tangan atau pilih file PNG atau JPG berisi tanda tangan atau stempel.', 'Draw your signature or choose a PNG or JPG of your signature or stamp.'),
      tr('Pilih halaman, lalu atur letak dan ukuran gambar sebelum menyimpan salinan PDF.', 'Choose a page, then position and resize the image before saving a copy.'),
    ],
    detail: tr('Tanda tangan atau stempel akan terlihat sebagai gambar di halaman. Untuk tanda tangan digital dengan sertifikat, gunakan alat khusus.', 'The signature or stamp appears as an image on the page. For a digital signature backed by a certificate, use a dedicated signing tool.'),
    related: ['fill-form', 'watermark', 'protect'],
  },
  'edit-text': {
    steps: [
      tr('Buka PDF dengan teks yang bisa dipilih.', 'Choose a PDF with selectable text.'),
      tr('Pilih baris yang ingin kamu edit di pratinjau atau tambahkan teks baru.', 'Select a line in the preview to edit it, or add new text.'),
      tr('Periksa perubahanmu, lalu simpan PDF baru.', 'Review your changes and save a new PDF.'),
    ],
    detail: tr('Tulisan di dalam foto atau hasil scan menyatu dengan gambar. Gunakan OCR untuk menyalin tulisannya atau Sensor PDF untuk menutupi data pribadi.', 'Text in a photo or scan is part of the image. Use OCR to copy the words or Redact PDF to hide sensitive details.'),
    related: ['ocr', 'redact', 'extract-text'],
  },
  'scan-document': {
    steps: [
      tr('Pilih Kamera perangkat, ambil foto, lalu konfirmasi di aplikasi kamera. Kamu juga bisa memilih foto dari galeri.', 'Select Device camera, take a photo, and confirm it in your camera app. You can also choose a photo from your gallery.'),
      tr('Periksa sudut dan filter tiap halaman. Pilih Dokumen Bersih untuk meratakan pencahayaan atau Hitam-putih adaptif untuk halaman berisi teks.', 'Check the corners and filter on each page. Use Clean Document to even out lighting or Adaptive Black and White for text.'),
      tr('Unduh semua halaman sebagai satu PDF ukuran A4.', 'Download all pages as one A4 PDF.'),
    ],
    detail: tr('Di ponsel yang mendukungnya, Kamera perangkat membuka aplikasi kamera bawaan. Setelah kamu mengonfirmasi foto, pemindai menambahkannya ke daftar halaman dan mencari sudut dokumen. Gunakan OCR jika ingin mencari atau menyalin teks di PDF.', 'On supported phones, Device camera opens your phone\'s camera app. Once you confirm a photo, the scanner adds it to the page list and looks for the corners. Use OCR to search or copy text in the PDF.'),
    related: ['ocr', 'crop', 'compress'],
  },
  ocr: {
    steps: [
      tr('Pilih PDF hasil scan.', 'Choose a scanned PDF.'),
      tr('Jalankan OCR. PrivaPDF melewati halaman yang sudah berisi setidaknya 100 karakter teks di luar spasi.', 'Run OCR. PrivaPDF skips pages that already contain at least 100 characters of text, excluding spaces.'),
      tr('Simpan PDF yang teksnya bisa dicari atau unduh teksnya saja sebagai TXT.', 'Save a searchable PDF or download just the text as a TXT file.'),
    ],
    detail: tr('OCR mengenali teks bahasa Indonesia dan Inggris. Saat pertama dipakai, browser mengunduh program OCR dan data bahasa. Periksa kembali nama dan angka, terutama jika hasil scan buram.', 'OCR reads Indonesian and English text. Your browser downloads the OCR software and language data the first time you use it. Check names and numbers carefully, especially in blurry scans.'),
    related: ['scan-document', 'extract-text', 'compress', 'split'],
  },
  'image-to-pdf': {
    steps: [
      tr('Pilih satu gambar JPG atau PNG.', 'Choose a JPG or PNG image.'),
      tr('Ubah gambar menjadi PDF, lalu simpan hasilnya.', 'Convert the image to PDF and save it.'),
      tr('Untuk beberapa gambar, gunakan Scan dokumen atau gabungkan PDF yang sudah kamu buat.', 'For several images, use Scan documents or merge the PDFs you\'ve created.'),
    ],
    detail: tr('Kamu bisa menyimpan foto dokumen atau tangkapan layar sebagai PDF. Gambar asli tetap ada di perangkatmu.', 'Save a document photo or screenshot as a PDF. The original image stays on your device.'),
    related: ['merge', 'pdf-to-image', 'image-toolkit'],
  },
  'pdf-to-image': {
    steps: [
      tr('Pilih PDF yang ingin diubah menjadi gambar.', 'Choose the PDF you want to turn into images.'),
      tr('Pilih PNG atau JPEG dan tentukan resolusinya.', 'Choose PNG or JPEG and set the resolution.'),
      tr('Unduh gambar secara terpisah atau sekaligus dalam satu ZIP.', 'Download the images separately or together in a ZIP file.'),
    ],
    detail: tr('Pilih PNG agar teks dan diagram tetap tajam. JPEG cocok untuk foto dan hasil scan berwarna. Makin tinggi resolusinya, biasanya makin besar filenya.', 'Choose PNG for sharp text and diagrams. JPEG works well for photos and color scans. Higher resolutions usually mean larger files.'),
    related: ['image-to-pdf', 'split', 'image-toolkit'],
  },
};

export function ToolGuide({ toolId }: { toolId: string }) {
  const guide = guides[toolId];
  if (!guide) return null;

  return <section className="tool-guide">
    <h2>{tr('Cara pakai', 'How to use this tool')}</h2>
    <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
    <p>{guide.detail}</p>
    <h3>{tr('Alat terkait', 'Related tools')}</h3>
    <ul>{guide.related.map((id) => {
      const tool = tools.find((item) => item.id === id);
      return <li key={id}><Link to={`/tools/${id}`}>{tool?.searchName || tool?.label}</Link></li>;
    })}</ul>
  </section>;
}
