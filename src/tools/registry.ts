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
    searchName: ['Gabungkan PDF', 'Merge PDF'],
    description: ['Gabungkan beberapa PDF. Atur urutan file atau halaman dan buang halaman yang tidak perlu.', 'Combine PDFs, rearrange files or pages, and remove pages you don\'t need.'],
  },
  {
    id: 'split', label: ['Pisahkan PDF', 'Split PDF'], accept: PDF,
    description: ['Pisahkan PDF per halaman, rentang, atau kelompok halaman.', 'Split a PDF into separate files by page, range, or group.'],
  },
  {
    id: 'delete-pages', label: ['Hapus halaman', 'Delete pages'], accept: PDF,
    searchName: ['Hapus halaman PDF', 'Delete PDF pages'],
    description: ['Pilih halaman yang ingin dihapus, lalu simpan PDF baru.', 'Choose which pages to remove and save a new PDF.'],
  },
  {
    id: 'reorder-pages', label: ['Susun ulang halaman', 'Reorder pages'], accept: PDF,
    searchName: ['Susun ulang halaman PDF', 'Reorder PDF pages'],
    description: ['Seret halaman untuk mengubah urutannya di PDF.', 'Drag pages into the order you want.'],
  },
  {
    id: 'rotate', label: ['Putar halaman', 'Rotate pages'], accept: PDF,
    searchName: ['Putar halaman PDF', 'Rotate PDF pages'],
    description: ['Putar satu halaman atau beberapa halaman PDF sesuai kebutuhan.', 'Rotate one or more PDF pages left, right, or upside down.'],
  },
  {
    id: 'page-numbers', label: ['Nomor halaman', 'Page numbers'], accept: PDF,
    searchName: ['Tambahkan nomor halaman PDF', 'Add PDF page numbers'],
    description: ['Beri nomor halaman secara otomatis. Pilih posisi dan nomor awalnya.', 'Number PDF pages automatically. Choose where the numbers go and where to start.'],
  },
  {
    id: 'watermark', label: ['Tanda air', 'Watermark'], accept: PDF,
    searchName: ['Tambahkan tanda air ke PDF', 'Watermark PDF'],
    description: ['Beri tanda air berupa teks atau gambar. Atur letak dan transparansinya.', 'Add text or an image to every page. Choose its position and opacity.'],
  },
  {
    id: 'n-up', label: ['Halaman per lembar', 'Pages per sheet'], accept: PDF,
    searchName: ['Cetak beberapa halaman PDF per lembar', 'Print multiple PDF pages per sheet'],
    description: ['Susun 2 atau 4 halaman per lembar atau buat buklet yang bisa dilipat.', 'Fit 2 or 4 pages on each sheet or arrange them as a folded booklet.'],
  },
  {
    id: 'resize', label: ['Ubah ukuran halaman', 'Resize pages'], accept: PDF,
    description: ['Sesuaikan halaman dengan A4, F4, Letter, atau Legal. Isi tetap utuh dan proporsional.', 'Fit each page to A4, F4, Letter, or Legal without stretching or cutting off content.'],
  },
  {
    id: 'split-page', label: ['Bagi halaman', 'Split page'], accept: PDF,
    description: ['Bagi setiap lembar menjadi dua atau empat halaman. Cocok untuk scan buku dan poster.', 'Divide each sheet into two or four pages for book scans and posters.'],
  },
  {
    id: 'insert-pages', label: ['Sisipkan halaman', 'Insert pages'], accept: PDF,
    description: ['Tambahkan halaman kosong, kertas bergaris, atau seluruh isi PDF lain di posisi pilihanmu.', 'Insert blank pages, lined paper, or another PDF at a specific page number.'],
  },
  {
    id: 'header-footer', label: ['Header & footer', 'Header & footer'], accept: PDF,
    description: ['Tambahkan nama instansi, tanggal cetak, atau label khusus di atas dan bawah halaman.', 'Add an organization name, print date, or custom label at the top and bottom of each page.'],
  },
  {
    id: 'reverse', label: ['Balik urutan halaman', 'Reverse pages'], accept: PDF,
    description: ['Mulai dari halaman terakhir dan akhiri dengan halaman pertama. Cocok untuk scan yang terbalik urutannya.', 'Put the last page first and the first page last to fix scans in reverse order.'],
  },
  {
    id: 'compare', label: ['Bandingkan PDF', 'Compare PDFs'], accept: PDF,
    description: ['Lihat dua versi berdampingan dan tandai bagian yang berubah pada setiap halaman.', 'View two versions side by side and highlight visual changes on each page.'],
  },
  {
    id: 'repair', label: ['Perbaiki PDF', 'Repair PDF'], accept: PDF,
    description: ['Coba pulihkan PDF yang sulit dibuka dengan membangun ulang struktur file dan tabel referensi.', 'Try to reopen a damaged PDF by rebuilding its structure and cross-reference table.'],
  },
  {
    id: 'extract-images', label: ['Ekstrak gambar', 'Extract images'], accept: PDF,
    description: ['Ambil gambar yang tertanam di PDF pada resolusi aslinya dan unduh dalam satu ZIP.', 'Save embedded images at their original pixel dimensions in one ZIP file.'],
  },
  {
    id: 'pdf-info', label: ['Info & inspeksi PDF', 'Inspect PDF'], accept: PDF,
    description: ['Periksa versi PDF, ukuran tiap halaman, objek, font, proteksi, dan lampiran.', 'Check the PDF version, page sizes, objects, fonts, encryption, and attachments.'],
  },
  {
    id: 'crop', label: ['Potong halaman', 'Crop pages'], accept: PDF,
    searchName: ['Potong halaman PDF', 'Crop PDF pages'],
    description: ['Potong tepi halaman satu per satu atau gunakan batas yang sama untuk seluruh PDF.', 'Trim each page separately or apply the same crop to the entire PDF.'],
  },
  {
    id: 'compress', label: ['Kompres PDF', 'Compress PDF'], accept: PDF,
    description: ['Perkecil ukuran PDF. Pilih Ringan untuk teks atau coba Sedang dan Kuat untuk hasil scan.', 'Shrink your PDF. Try Light for text documents or Medium and Strong for scans.'],
  },
  {
    id: 'unlock', label: ['Hapus proteksi', 'Unlock PDF'], accept: PDF,
    searchName: ['Buka proteksi PDF', 'Unlock PDF'],
    description: ['Hapus kata sandi atau batasan akses PDF. Masukkan kata sandi jika diminta.', 'Remove a PDF password or access restrictions. Enter the password if prompted.'],
  },
  {
    id: 'protect', label: ['Lindungi PDF', 'Protect PDF'], accept: PDF,
    searchName: ['Lindungi PDF dengan kata sandi', 'Password-protect a PDF'],
    description: ['Buat kata sandi agar hanya orang yang mengetahuinya yang bisa membuka PDF. PrivaPDF memakai enkripsi AES-256.', 'Set a password to open the PDF. PrivaPDF protects the file with AES-256 encryption.'],
  },
  {
    id: 'attach-files', label: ['Sematkan file', 'Attach files'], accept: PDF,
    searchName: ['Sisipkan file ke PDF', 'Embed files in PDF'],
    description: ['Sematkan file Word, Excel, ZIP, gambar, atau file lain ke PDF tanpa menambah halaman.', 'Attach Word documents, spreadsheets, ZIP files, images, or other files without adding pages to the PDF.'],
  },
  {
    id: 'extract-attachments', label: ['Ekstrak lampiran', 'Extract attachments'], accept: PDF,
    searchName: ['Ambil lampiran PDF', 'Download PDF attachments'],
    description: ['Lihat lampiran di dalam PDF. Unduh satu per satu atau sekaligus dalam satu ZIP.', 'See what\'s attached to a PDF. Download files individually or together in a ZIP file.'],
  },
  {
    id: 'metadata', label: ['Edit metadata', 'Edit metadata'], accept: PDF,
    searchName: ['Edit metadata PDF', 'Edit PDF metadata'],
    description: ['Ubah judul, nama penulis, subjek, dan kata kunci dokumen.', 'Edit the title, author, subject, and keywords of a PDF.'],
  },
  {
    id: 'edit-text', label: ['Edit teks PDF', 'Edit PDF text'], accept: PDF,
    description: ['Perbaiki tulisan atau tambahkan teks baru di PDF. PrivaPDF menghapus teks yang kamu ganti.', 'Edit a line or add new text. PrivaPDF removes the text you replace from the PDF.'],
  },
  {
    id: 'redact', label: ['Sensor PDF', 'Redact PDF'], accept: PDF,
    description: ['Tutupi data pribadi seperti NIK atau nomor rekening. PrivaPDF menghapus teks di balik kotak hitam.', 'Black out details such as ID or account numbers. PrivaPDF removes the text under each box.'],
  },
  {
    id: 'sanitize', label: ['Bersihkan PDF', 'Sanitize PDF'], accept: PDF,
    description: ['Hapus metadata, lampiran, JavaScript, dan riwayat revisi sebelum membagikan PDF.', 'Remove metadata, attachments, JavaScript, and revision history before sharing a PDF.'],
  },
  {
    id: 'pdf-to-image', label: ['PDF ke gambar', 'PDF to image'], accept: PDF,
    searchName: ['Ubah PDF ke JPG atau PNG', 'Convert PDF to JPG or PNG'],
    description: ['Simpan tiap halaman sebagai gambar PNG atau JPEG. Unduh terpisah atau dalam satu ZIP.', 'Save each page as a PNG or JPEG. Download the images separately or in one ZIP file.'],
  },
  {
    id: 'scan-document', label: ['Scan dokumen', 'Scan documents'], accept: `${IMG_TOOLKIT},image/heic,image/heif,.heic,.heif`,
    searchName: ['Scan dokumen ke PDF', 'Scan documents to PDF'],
    description: ['Foto dokumen atau pilih gambar dari galeri, atur urutan halaman, lalu simpan sebagai satu PDF.', 'Take photos or choose images from your gallery, arrange the pages, and save them as one PDF.'],
  },
  {
    id: 'ocr', label: ['OCR hasil scan', 'OCR for scans'], accept: PDF,
    description: ['Cari dan salin teks dari PDF hasil scan dalam bahasa Indonesia atau Inggris.', 'Make Indonesian or English text in scanned PDFs searchable and easy to copy.'],
  },
  {
    id: 'extract-text', label: ['PDF ke teks, Markdown & HTML', 'PDF to text, Markdown & HTML'], accept: PDF,
    description: ['Ekspor teks ke TXT, Markdown, atau HTML. Judul dan subjudul dikenali dari ukuran huruf.', 'Export text to TXT, Markdown, or HTML. Heading levels are inferred from font sizes.'],
  },
  {
    id: 'text-to-pdf', label: ['Teks & Markdown ke PDF', 'Text & Markdown to PDF'], accept: '.txt,.md,.markdown',
    description: ['Ketik, tempel, atau buka teks dan Markdown. Atur kertas dan periksa pratinjau sebelum mengunduh.', 'Type, paste, or open text and Markdown. Choose a paper size and preview the PDF.'],
  },
  {
    id: 'grayscale', label: ['PDF hitam putih', 'Grayscale PDF'], accept: PDF,
    description: ['Ubah halaman menjadi abu-abu atau hitam putih kontras tinggi untuk dicetak.', 'Turn pages into grayscale or high-contrast black and white for printing.'],
  },
  {
    id: 'flatten-image', label: ['PDF menjadi PDF gambar', 'Flatten to image PDF'], accept: PDF,
    description: ['Ubah setiap halaman menjadi gambar dengan DPI pilihan dan simpan semuanya dalam satu PDF.', 'Render each page at your chosen DPI and save the images together in one PDF.'],
  },
  {
    id: 'bookmarks', label: ['Penanda buku & daftar isi', 'Bookmarks & outline'], accept: PDF,
    description: ['Tambah, ubah, atau hapus penanda buku dan subjudul yang mengarah ke halaman tertentu.', 'Add, edit, or delete bookmarks and nested headings that jump to specific pages.'],
  },
  {
    id: 'annotate', label: ['Sorot & anotasi', 'Annotate PDF'], accept: PDF,
    description: ['Sorot teks, beri garis bawah, coret, gambar kotak, atau tempel catatan langsung di halaman.', 'Highlight, underline, strike out, draw boxes, or leave sticky notes on the page.'],
  },
  {
    id: 'verify-signature', label: ['Periksa tanda tangan digital', 'Verify digital signatures'], accept: PDF,
    description: ['Periksa kecocokan tanda tangan PKCS#7/CMS dengan isi PDF dan lihat informasi sertifikat.', 'Check PKCS#7/CMS signatures against PDF contents and view certificate details.'],
  },
  {
    id: 'sign', label: ['Tanda tangan / stempel', 'Sign / stamp'], accept: PDF,
    searchName: ['Tanda tangani PDF', 'Sign PDF'],
    description: ['Buat tanda tangan atau pilih gambar stempel, lalu tempatkan di halaman yang kamu inginkan.', 'Draw your signature or choose a stamp image and place it on any page.'],
  },
  {
    id: 'fill-form', label: ['Isi formulir', 'Fill out forms'], accept: PDF,
    searchName: ['Isi formulir PDF', 'Fill out PDF forms'],
    description: ['Ketik jawaban, centang kotak, atau pilih opsi di formulir PDF.', 'Type in fields, tick checkboxes, and choose options from dropdowns in a PDF form.'],
  },
  {
    id: 'flatten', label: ['Ratakan formulir', 'Flatten forms'], accept: PDF,
    searchName: ['Ratakan formulir PDF', 'Flatten PDF forms'],
    description: ['Jadikan isian formulir dan anotasi bagian dari halaman agar isian tidak bisa diedit lagi.', 'Turn form entries and annotations into page content so the fields can no longer be edited.'],
  },
  {
    id: 'image-to-pdf', label: ['Gambar ke PDF', 'Image to PDF'], accept: IMG,
    searchName: ['Ubah JPG atau PNG ke PDF', 'Convert JPG or PNG to PDF'],
    description: ['Simpan satu gambar PNG atau JPEG sebagai PDF.', 'Save a PNG or JPEG image as a PDF.'],
  },
  {
    id: 'image-toolkit', label: ['Olah gambar', 'Image tools'], accept: IMG_TOOLKIT,
    description: ['Ubah ukuran, kompres, atau konversi gambar PNG, JPEG, dan WebP sekaligus. Data EXIF seperti lokasi GPS ikut dihapus.', 'Resize, compress, or convert PNG, JPEG, and WebP images in batches. This also removes EXIF data such as GPS coordinates.'],
  },
  {
    id: 'image-watermark', label: ['Tanda air gambar', 'Image watermark'], accept: IMG_TOOLKIT,
    description: ['Beri tanda air berupa teks atau logo pada satu atau beberapa foto PNG, JPEG, atau WebP.', 'Watermark one or more PNG, JPEG, or WebP photos with text or a logo.'],
  },
  {
    id: 'remove-bg', label: ['Hapus latar', 'Remove background'], accept: IMG,
    description: ['Hapus latar dengan AI atau pilih warna yang ingin dihapus. Simpan sebagai PNG transparan atau beri warna latar baru.', 'Remove the background with AI or pick a color to erase. Save a transparent PNG or choose a new background color.'],
  },
  {
    id: 'office-to-pdf', label: ['Office ke PDF', 'Office to PDF'], accept: OFFICE,
    description: ['Ubah file Word, Excel, PowerPoint, OpenDocument, RTF, CSV, atau HTML menjadi PDF di browser.', 'Convert Word, Excel, PowerPoint, OpenDocument, RTF, CSV, or HTML files to PDF in your browser.'],
  },
];

export const tools: Tool[] = definitions.map(({ label, description, searchName, ...tool }) => ({
  ...tool,
  label: tr(...label),
  description: tr(...description),
  searchName: searchName && tr(...searchName),
}));

// Keep search independent of the UI language, including mixed-language queries.
const searchAliases: Record<string, string[]> = {
  sign: ['tanda tangan', 'signature', 'sign pdf', 'tanda tangan pdf'],
  'extract-text': ['ekstrak teks', 'extract text', 'pdf to markdown', 'pdf to html', 'pdf ke markdown', 'ekstrak teks dari pdf', 'pdf to txt', 'md'],
  'text-to-pdf': ['buat pdf dari teks', 'markdown to pdf', 'md to pdf', 'txt ke pdf', 'editor markdown', 'markdown ke pdf'],
  'grayscale': ['hitam-putih', 'grayscale', 'greyscale', 'monokrom', 'black and white', 'hemat tinta', 'convert to grayscale'],
  'flatten-image': ['flatten to image', 'rasterize pdf', 'ubah pdf menjadi gambar', 'rasterisasi', 'image only', 'dpi'],
  'bookmarks': ['toc', 'bookmark editor', 'daftar isi', 'outline editor', 'table of contents', 'markah'],
  'annotate': ['highlight pdf', 'underline', 'strikeout', 'sticky notes', 'komentar', 'sorot teks', 'anotasi pdf'],
  'verify-signature': ['verifikasi sertifikat', 'signature verification', 'e-meterai', 'verify pdf', 'tanda tangan elektronik', 'certificate'],
  'resize': ['scale pdf', 'resize pdf', 'ubah ukuran pdf', 'folio', 'skala'],
  'split-page': ['book split', 'poster', 'belah halaman', 'a3 ke a4', 'split pages'],
  'insert-pages': ['sisipkan pdf', 'insert pdf', 'blank page', 'halaman putih', 'tambah halaman'],
  'header-footer': ['kepala halaman', 'kaki halaman', 'kop surat', 'header footer', 'teks atas'],
  'reverse': ['reverse order', 'balik halaman', 'duplex', 'reverse pdf'],
  'compare': ['compare pdf', 'diff pdf', 'perbedaan', 'revisi'],
  'repair': ['xref', 'qpdf', 'rusak', 'recovery', 'fix pdf'],
  'extract-images': ['ambil foto', 'extract images from pdf', 'ekstrak gambar dari pdf'],
  'pdf-info': ['pdf info', 'pdf properties', 'properti pdf', 'inspect pdf', 'info pdf', 'metadata pdf'],
  merge: ['gabung PDF'],
  'reorder-pages': ['urutkan ulang', 'urutkan halaman PDF'],
  'image-toolkit': ['toolkit gambar', 'image toolkit', 'resize'],
  'office-to-pdf': ['ODT', 'ODS', 'ODP', 'DOCX', 'XLSX', 'PPTX'],
  protect: ['password', 'kata sandi', 'beri password', 'beri password pada PDF', 'password protect PDF'],
  unlock: ['hapus password', 'remove password', 'buka PDF terkunci'],
  ocr: ['OCR PDF hasil scan', 'OCR scanned PDF'],
  'remove-bg': ['hapus background', 'warna solid', 'pas foto'],
  'attach-files': ['attachment', 'PDF attachments', 'lampiran', 'tambah lampiran', 'sisipkan file', 'attach file'],
  'extract-attachments': ['ambil file', 'unduh lampiran', 'extract attachments'],
};
const searchIndex = definitions.map(({ id, label, description, searchName }, index) => {
  const names = [...label, ...(searchName ?? []), ...(searchAliases[id] ?? []), id].map((name) => name.toLowerCase());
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
