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
    detail: tr('Halaman PDF tetap sama. File tersimpan di dalam PDF dan bisa diambil lewat Ekstrak lampiran. Batas ukuran 50 MB per file dan 120 MB total termasuk PDF utama.', 'Pages stay the same. Use Extract attachments to retrieve the embedded files. Each file can be up to 50 MB, with a total of 120 MB including the main PDF.'),
    related: ['extract-attachments', 'protect', 'sanitize'],
  },
  'extract-attachments': {
    steps: [
      tr('Pilih PDF hingga 120 MB.', 'Choose a PDF up to 120 MB.'),
      tr('Periksa nama dan ukuran lampiran yang ditemukan.', 'Review the names and sizes of the attachments found.'),
      tr('Unduh file pilihan atau simpan semuanya sebagai ZIP.', 'Download individual files or save them all as a ZIP.'),
    ],
    detail: tr('Alat ini mengambil file yang disematkan dalam PDF. Total ukuran lampiran setelah diekstrak maksimal 120 MB. Hanya buka file dari sumber tepercaya.', 'This tool retrieves files embedded in a PDF. Extracted attachments can total up to 120 MB. Only open files from trusted sources.'),
    related: ['attach-files', 'sanitize', 'extract-text'],
  },
  merge: {
    steps: [
      tr('Pilih dua atau lebih file PDF.', 'Choose two or more PDF files.'),
      tr('Seret file atau halaman ke urutan yang diinginkan. Hapus halaman yang tidak ingin disertakan.', 'Drag files or pages into the order you want. Remove any pages you want to leave out.'),
      tr('Jalankan penggabungan untuk menyimpan satu PDF baru.', 'Run the merge to save one new PDF.'),
    ],
    detail: tr('Kamu bisa menggabungkan hingga 10 file dengan batas 50 MB per file dan 120 MB total, misalnya untuk menyatukan lampiran atau beberapa hasil scan. Dokumen diproses langsung di browser.', 'Combine up to 10 files, with a 50 MB limit per file and 120 MB total. Use it to join attachments or separate scans. Documents are processed in your browser.'),
    related: ['reorder-pages', 'split', 'compress'],
  },
  compress: {
    steps: [
      tr('Pilih PDF yang ingin diperkecil.', 'Choose the PDF you want to shrink.'),
      tr('Pilih Ringan agar teks tetap bisa dipilih, atau Sedang dan Kuat untuk dokumen hasil scan.', 'Choose Light to keep text selectable, or Medium or Strong for scanned documents.'),
      tr('Jalankan kompresi. Hasil diunduh jika ukurannya lebih kecil dari file awal.', 'Run compression. The result downloads if it is smaller than the original.'),
    ],
    detail: tr('Mode Sedang dan Kuat mengubah halaman menjadi gambar. Untuk dokumen berisi teks atau formulir, coba Ringan terlebih dahulu. Ukuran akhir bergantung pada isi PDF.', 'Medium and Strong convert pages to images. Try Light first for documents with text or forms. The final size depends on the contents of the PDF.'),
    related: ['merge', 'split', 'ocr'],
  },
  split: {
    steps: [
      tr('Pilih PDF yang ingin dipisahkan.', 'Choose the PDF you want to split.'),
      tr('Pilih halaman satu per satu, tentukan rentang seperti 2–5, atau buat kelompok halaman.', 'Select individual pages, enter ranges such as 2–5, or create groups of pages.'),
      tr('Simpan PDF hasil pemisahan, atau gabungkan beberapa hasil dalam satu ZIP.', 'Save the split PDFs, or download multiple results in a ZIP.'),
    ],
    detail: tr('Gunakan alat ini saat hanya perlu membagikan beberapa halaman, misalnya satu bab dari dokumen yang lebih panjang. PDF asli tetap tersimpan di perangkatmu.', 'Use this tool when you only need to share a few pages, such as one chapter of a longer document. The original PDF remains on your device.'),
    related: ['delete-pages', 'merge', 'reorder-pages'],
  },
  sign: {
    steps: [
      tr('Pilih PDF yang perlu ditandatangani.', 'Choose the PDF you need to sign.'),
      tr('Gambar tanda tangan atau pilih gambar PNG/JPG untuk tanda tangan atau stempel.', 'Draw a signature or choose a PNG/JPG image for your signature or stamp.'),
      tr('Atur halaman, posisi, dan ukuran. Simpan salinan PDF setelah selesai.', 'Set the page, position, and size. Save a copy of the PDF when you are done.'),
    ],
    detail: tr('Alat ini menempelkan tanda tangan atau stempel visual pada halaman. Tanda tangan digital berbasis sertifikat memerlukan alat lain.', 'This tool places a visible signature or stamp on a page. A certificate-based digital signature requires a separate tool.'),
    related: ['fill-form', 'watermark', 'protect'],
  },
  'edit-text': {
    steps: [
      tr('Pilih PDF dengan teks yang bisa diseleksi.', 'Choose a PDF with selectable text.'),
      tr('Pada pratinjau, pilih baris untuk diubah atau tambahkan kotak teks baru.', 'In the preview, pick a line to change or add a new text box.'),
      tr('Simpan PDF baru setelah memeriksa perubahan.', 'Save a new PDF after reviewing the changes.'),
    ],
    detail: tr('Teks yang merupakan bagian dari foto atau hasil scan tidak bisa diedit sebagai baris teks. Gunakan OCR untuk menyalin teks hasil scan atau Sensor PDF untuk menutup area sensitif.', 'Text that is part of a photo or scan cannot be edited as a text line. Use OCR to copy scanned text or Redact PDF to cover sensitive areas.'),
    related: ['ocr', 'redact', 'extract-text'],
  },
  'scan-document': {
    steps: [
      tr('Pilih Kamera perangkat, ambil foto, lalu konfirmasi hasilnya di kamera. Kamu juga bisa memilih foto yang sudah ada.', 'Select Device camera, take a photo, and confirm it in the camera app. You can also choose an existing photo.'),
      tr('Periksa sudut dokumen dan pratinjau filter pada tiap halaman. Pilih Dokumen Bersih untuk meratakan pencahayaan atau Hitam-putih adaptif untuk halaman teks.', 'Review the document corners and filter preview on each page. Choose Clean Document to even out lighting or Adaptive Black and White for text pages.'),
      tr('Unduh semua halaman sebagai satu PDF ukuran A4.', 'Download all pages as one A4 PDF.'),
    ],
    detail: tr('Kamera perangkat membuka kamera bawaan di ponsel yang mendukung. Foto ditambahkan ke sesi setelah dipilih atau dikonfirmasi, lalu sudut dokumen diperiksa. Gunakan OCR PDF hasil scan untuk membuat teksnya bisa dicari atau disalin.', 'Device camera opens the built-in camera on supported phones. The photo is added to the session after you choose or confirm it, then the document corners are checked. Use OCR scanned PDF to make text searchable or copyable.'),
    related: ['ocr', 'crop', 'compress'],
  },
  ocr: {
    steps: [
      tr('Pilih PDF hasil scan yang ingin dibuat bisa dicari.', 'Choose the scanned PDF you want to make searchable.'),
      tr('Jalankan OCR. Halaman yang sudah memiliki teks dilewati.', 'Run OCR. Pages that already contain text are skipped.'),
      tr('Simpan PDF dengan lapisan teks atau unduh hasil sebagai file TXT.', 'Save a PDF with a text layer or download the result as a TXT file.'),
    ],
    detail: tr('OCR mengenali teks Indonesia dan Inggris di browser. Pertama kali dipakai, browser mengunduh mesin dan data bahasa. Periksa ulang nama, angka, dan teks pada hasil scan yang buram.', 'OCR recognizes Indonesian and English text in your browser. On first use the browser downloads the engine and language data. Double-check names, numbers, and text in blurry scans.'),
    related: ['scan-document', 'extract-text', 'compress', 'split'],
  },
  'image-to-pdf': {
    steps: [
      tr('Pilih satu foto JPG atau gambar PNG.', 'Choose one JPG photo or PNG image.'),
      tr('Jalankan konversi untuk mengunduh gambar sebagai PDF.', 'Run the conversion to download the image as a PDF.'),
      tr('Untuk beberapa gambar, konversi tiap gambar dan gabungkan PDF hasilnya.', 'For multiple images, convert each image and then merge the resulting PDFs.'),
    ],
    detail: tr('Cocok untuk menyimpan foto dokumen atau tangkapan layar sebagai PDF. File gambar tetap di perangkat dan hasilnya disimpan ke folder unduhan browser.', 'Use this to save a photo of a document or a screenshot as a PDF. The image stays on your device and the result is saved to your browser’s downloads folder.'),
    related: ['merge', 'pdf-to-image', 'image-toolkit'],
  },
  'pdf-to-image': {
    steps: [
      tr('Pilih PDF yang ingin diubah menjadi gambar.', 'Choose the PDF you want to turn into images.'),
      tr('Pilih PNG atau JPEG, kemudian tentukan resolusi gambar.', 'Choose PNG or JPEG and set the image resolution.'),
      tr('Unduh gambar per halaman atau semua gambar dalam satu ZIP.', 'Download the images page by page or all together in a ZIP.'),
    ],
    detail: tr('PNG cocok untuk gambar teks atau diagram yang harus tetap tajam. Pilih JPEG untuk foto atau scan berwarna. Resolusi lebih tinggi bisa menambah ukuran file.', 'PNG is useful for sharp text or diagrams. Choose JPEG for photos or color scans. Higher resolutions may increase file sizes.'),
    related: ['image-to-pdf', 'split', 'image-toolkit'],
  },
};

export function ToolGuide({ toolId }: { toolId: string }) {
  const guide = guides[toolId];
  if (!guide) return null;

  return <section className="tool-guide">
    <h2>{tr('Cara menggunakan alat ini', 'How to use this tool')}</h2>
    <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
    <p>{guide.detail}</p>
    <h3>{tr('Alat terkait', 'Related tools')}</h3>
    <ul>{guide.related.map((id) => {
      const tool = tools.find((item) => item.id === id);
      return <li key={id}><Link to={`/tools/${id}`}>{tool?.searchName || tool?.label}</Link></li>;
    })}</ul>
  </section>;
}
