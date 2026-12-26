import { Link } from 'react-router-dom';
import { tr } from '../lib/i18n';
import { tools } from '../tools/registry';

export const guides: Record<string, { steps: string[]; detail: string; related: string[] }> = {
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
