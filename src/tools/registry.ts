import { tr } from '../lib/i18n';
export type Tool = { id: string; label: string; description: string; searchName?: string; accept?: string; capability?: boolean };
const PDF = 'application/pdf,.pdf';
const IMG = 'image/png,image/jpeg,.png,.jpg,.jpeg';
const IMG_TOOLKIT = 'image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp';
const OFFICE = '.doc,.docx,.xls,.xlsx,.odt,.ods,.odp,.ppt,.pptx,.rtf,.csv,.html,.htm,application/msword,application/vnd.ms-excel,application/vnd.ms-powerpoint,application/vnd.oasis.opendocument.text,application/vnd.oasis.opendocument.spreadsheet,application/vnd.oasis.opendocument.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/csv,text/html';

type Translations = [indonesian: string, english: string];
type ToolDefinition = Pick<Tool, 'id' | 'accept' | 'capability'> & {
  label: Translations;
  description: Translations;
  searchName?: Translations;
};

const definitions: ToolDefinition[] = [
  {
    id: 'merge', label: ['Gabungkan PDF', 'Merge PDF'], accept: PDF,
    searchName: ['Gabung PDF', 'Merge PDF'],
    description: ['Gabungkan beberapa PDF, atur urutan & hapus halaman secara visual.', 'Combine several PDFs, reorder and remove pages visually.'],
  },
  {
    id: 'split', label: ['Pisahkan PDF', 'Split PDF'], accept: PDF,
    description: ['Ekstrak halaman pilihan sebagai PDF baru.', 'Extract chosen pages as new PDFs.'],
  },
  {
    id: 'delete-pages', label: ['Hapus halaman', 'Delete pages'], accept: PDF,
    searchName: ['Hapus Halaman PDF', 'Delete PDF Pages'],
    description: ['Buang halaman yang tidak diinginkan dari PDF.', 'Remove unwanted pages from a PDF.'],
  },
  {
    id: 'reorder-pages', label: ['Urutkan ulang', 'Reorder pages'], accept: PDF,
    searchName: ['Urutkan Halaman PDF', 'Reorder PDF Pages'],
    description: ['Susun ulang urutan halaman PDF.', 'Rearrange the order of PDF pages.'],
  },
  {
    id: 'rotate', label: ['Putar halaman', 'Rotate pages'], accept: PDF,
    searchName: ['Putar Halaman PDF', 'Rotate PDF Pages'],
    description: ['Putar semua halaman PDF.', 'Rotate PDF pages.'],
  },
  {
    id: 'page-numbers', label: ['Nomor halaman', 'Page numbers'], accept: PDF,
    searchName: ['Tambah Nomor Halaman PDF', 'Add PDF Page Numbers'],
    description: ['Tambahkan nomor halaman otomatis ke PDF.', 'Add automatic page numbers to a PDF.'],
  },
  {
    id: 'watermark', label: ['Tanda air', 'Watermark'], accept: PDF,
    searchName: ['Tambah Watermark PDF', 'Watermark PDF'],
    description: ['Tambahkan tanda air teks atau gambar transparan ke semua halaman.', 'Add a transparent text or image watermark to every page.'],
  },
  {
    id: 'n-up', label: ['Halaman per lembar', 'Pages per sheet'], accept: PDF,
    searchName: ['Cetak Beberapa Halaman PDF per Lembar', 'Print PDF Pages per Sheet'],
    description: ['Cetak 2 atau 4 halaman dalam satu lembar, atau susun jadi buklet lipat.', 'Print 2 or 4 pages on one sheet, or lay them out as a folded booklet.'],
  },
  {
    id: 'crop', label: ['Potong halaman', 'Crop pages'], accept: PDF,
    searchName: ['Potong Halaman PDF', 'Crop PDF Pages'],
    description: ['Kustom margin untuk memotong semua halaman PDF.', 'Custom margins to crop PDF pages.'],
  },
  {
    id: 'compress', label: ['Kompres PDF', 'Compress PDF'], accept: PDF,
    description: ['Perkecil ukuran PDF. Tingkat Sedang/Kuat merender ulang halaman jadi gambar, efektif untuk hasil scan.', 'Shrink a PDF. Medium/Strong levels re-render pages as images, effective for scans.'],
  },
  {
    id: 'unlock', label: ['Hapus proteksi', 'Unlock PDF'], accept: PDF,
    searchName: ['Buka Proteksi PDF', 'Unlock PDF'],
    description: ['Buka PDF yang terkunci atau terenkripsi, dengan password atau hapus restriction.', 'Open a locked or encrypted PDF with its password, or remove restrictions.'],
  },
  {
    id: 'protect', label: ['Beri password', 'Protect PDF'], accept: PDF,
    searchName: ['Beri Password pada PDF', 'Password Protect PDF'],
    description: ['Enkripsi PDF dengan password (AES-256) agar hanya bisa dibuka oleh pemegang password.', 'Encrypt a PDF with a password (AES-256) so only the password holder can open it.'],
  },
  {
    id: 'attach-files', label: ['Sematkan file', 'Attach files'], accept: PDF,
    searchName: ['Sisipkan file ke PDF', 'Embed files in PDF'],
    description: ['Tambahkan file Word, Excel, ZIP, gambar, atau file lain sebagai lampiran PDF.', 'Add Word, Excel, ZIP, images, or other files as PDF attachments.'],
  },
  {
    id: 'extract-attachments', label: ['Ekstrak lampiran', 'Extract attachments'], accept: PDF,
    searchName: ['Ambil lampiran PDF', 'Download PDF attachments'],
    description: ['Lihat daftar file yang disematkan di PDF dan unduh satu per satu atau sekaligus sebagai ZIP.', 'View files embedded in a PDF and download them individually or together as a ZIP.'],
  },
  {
    id: 'metadata', label: ['Edit metadata', 'Edit metadata'], accept: PDF,
    searchName: ['Edit Metadata PDF', 'Edit PDF Metadata'],
    description: ['Ubah judul, penulis, subjek, dan kata kunci PDF.', 'Change the PDF title, author, subject, and keywords.'],
  },
  {
    id: 'edit-text', label: ['Edit teks PDF', 'Edit PDF text'], accept: PDF,
    description: ['Ubah atau tambah teks langsung di PDF. Teks lama dihapus dari isi file, bukan sekadar ditutup.', 'Change or add text directly in a PDF. Old text is removed from the file, not just covered up.'],
  },
  {
    id: 'redact', label: ['Sensor PDF', 'Redact PDF'], accept: PDF,
    description: ['Tutup permanen data sensitif (NIK, nomor rekening, alamat) dengan kotak hitam. Teks di bawahnya benar-benar dihapus.', 'Permanently black out sensitive data (ID numbers, account numbers, addresses). The text underneath is truly removed.'],
  },
  {
    id: 'sanitize', label: ['Bersihkan PDF', 'Sanitize PDF'], accept: PDF,
    description: ['Hapus data tersembunyi sebelum berbagi: info penulis, metadata, lampiran, JavaScript, dan riwayat revisi.', 'Strip hidden data before sharing: author info, metadata, attachments, JavaScript, and revision history.'],
  },
  {
    id: 'pdf-to-image', label: ['PDF ke gambar', 'PDF to image'], accept: PDF,
    searchName: ['Ubah PDF ke JPG atau PNG', 'Convert PDF to JPG or PNG'],
    description: ['Konversi setiap halaman PDF menjadi PNG atau JPEG.', 'Convert every PDF page to PNG or JPEG.'],
  },
  {
    id: 'scan-document', label: ['Scan dokumen', 'Scan documents'], accept: `${IMG_TOOLKIT},image/heic,image/heif,.heic,.heif`,
    searchName: ['Scan Dokumen ke PDF', 'Scan Documents to PDF'],
    description: ['Ambil foto dokumen atau pilih gambar, lalu susun dan simpan sebagai satu PDF.', 'Capture document pages or choose images, then arrange and save them as one PDF.'],
  },
  {
    id: 'ocr', label: ['OCR PDF hasil scan', 'OCR scanned PDF'], accept: PDF,
    description: ['Kenali teks di PDF hasil scan agar bisa dicari dan disalin. Bahasa Indonesia & Inggris, diproses di perangkatmu.', 'Recognize text in scanned PDFs so it can be searched and copied. Indonesian & English, processed on your device.'],
  },
  {
    id: 'extract-text', label: ['Ekstrak teks', 'Extract text'], accept: PDF,
    searchName: ['Ekstrak Teks dari PDF', 'Extract Text from PDF'],
    description: ['Ambil semua teks dari PDF dan simpan sebagai file teks.', 'Pull all text out of a PDF and save it as a text file.'],
  },
  {
    id: 'sign', label: ['Tanda tangan / stempel', 'Sign / stamp'], accept: PDF,
    searchName: ['Tanda Tangan PDF', 'Sign PDF'],
    description: ['Gambar tanda tangan atau unggah gambar stempel, lalu tempel di halaman mana pun.', 'Draw a signature or upload a stamp image, then place it on any page.'],
  },
  {
    id: 'fill-form', label: ['Isi formulir', 'Fill form'], accept: PDF,
    searchName: ['Isi Formulir PDF', 'Fill PDF Forms'],
    description: ['Isi field formulir PDF (teks, checkbox, dropdown) langsung dari browser.', 'Fill PDF form fields (text, checkbox, dropdown) right in the browser.'],
  },
  {
    id: 'flatten', label: ['Ratakan (flatten)', 'Flatten'], accept: PDF,
    searchName: ['Ratakan Formulir PDF', 'Flatten PDF Forms'],
    description: ['Kunci formulir dan anotasi menjadi konten statis yang tidak bisa diubah.', 'Lock forms and annotations into static content that can no longer be changed.'],
  },
  {
    id: 'image-to-pdf', label: ['Gambar ke PDF', 'Image to PDF'], accept: IMG,
    searchName: ['Ubah JPG atau PNG ke PDF', 'Convert JPG or PNG to PDF'],
    description: ['Buat PDF dari PNG atau JPEG.', 'Make a PDF from PNG or JPEG.'],
  },
  {
    id: 'image-toolkit', label: ['Toolkit gambar', 'Image toolkit'], accept: IMG_TOOLKIT,
    description: ['Kompres, resize massal, dan konversi PNG/JPEG/WebP. Re-encode menghapus EXIF (GPS, info kamera).', 'Compress, batch-resize, and convert PNG/JPEG/WebP. Re-encoding strips EXIF (GPS, camera info).'],
  },
  {
    id: 'image-watermark', label: ['Tanda air gambar', 'Image watermark'], accept: IMG_TOOLKIT,
    description: ['Tambahkan tanda air teks atau logo ke foto (PNG/JPEG/WebP), satu atau banyak sekaligus.', 'Add a text or logo watermark to photos (PNG/JPEG/WebP), one or many at once.'],
  },
  {
    id: 'remove-bg', label: ['Hapus latar', 'Remove background'], accept: IMG,
    description: ['Hapus latar foto dengan AI atau warna solid, lalu biarkan transparan atau ganti dengan warna (mis. pas foto merah/biru). Hasil PNG.', 'Remove a photo background with AI or by solid color, then keep it transparent or fill it with a color (e.g. red/blue ID photo). PNG output.'],
  },
  {
    id: 'office-to-pdf', label: ['Office ke PDF', 'Office to PDF'], accept: OFFICE,
    description: ['Konversi Word, Excel, PowerPoint, ODT/ODS/ODP, RTF, CSV, atau HTML secara lokal.', 'Convert Word, Excel, PowerPoint, ODT/ODS/ODP, RTF, CSV, or HTML locally.'],
  },
];

export const tools: Tool[] = definitions.map(({ label, description, searchName, ...tool }) => ({
  ...tool,
  label: tr(...label),
  description: tr(...description),
  searchName: searchName && tr(...searchName),
}));

// Keep search independent of the UI language, including mixed-language queries.
const searchIndex = definitions.map(({ id, label, description, searchName }, index) => {
  const names = [...label, ...(searchName ?? []), id].map((name) => name.toLowerCase());
  const text = [...names, ...description].join(' ').toLowerCase();
  return { tool: tools[index], names, text };
});

export function searchTools(query: string, ids?: readonly string[]): Tool[] {
  const phrase = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const terms = phrase.split(' ');
  const matches = searchIndex.filter(({ tool, text }) =>
    (!ids || ids.includes(tool.id)) && terms.every((term) => text.includes(term)));
  // Put exact names first when both directions of a conversion match.
  if (phrase) matches.sort((a, b) => Number(b.names.includes(phrase)) - Number(a.names.includes(phrase)));
  return matches.map(({ tool }) => tool);
}
