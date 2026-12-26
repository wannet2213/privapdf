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
    id: 'extract-text', label: ['Ekstrak teks', 'Extract text'], accept: PDF,
    searchName: ['Ekstrak teks dari PDF', 'Extract text from PDF'],
    description: ['Simpan teks dari semua halaman PDF ke dalam satu file TXT.', 'Save the text from every page of a PDF in one TXT file.'],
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
