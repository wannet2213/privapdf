import { lang, tr } from './i18n';
import { localizedPath, pagePath } from './page-language';
import { tools } from '../tools/registry';

export const siteOrigin = import.meta.env.VITE_SITE_URL || 'https://privapdf.my.id';
const brand = 'PrivaPDF';

const sections: Record<string, [string, string]> = {
  '/': [
    tr('Alat PDF Gratis Tanpa Upload', 'Free PDF Tools Without Uploading'),
    tr('Gabungkan, kompres, pisahkan, dan tanda tangani PDF gratis. PrivaPDF memproses dokumen di browser, tanpa upload ke server dan tanpa akun.',
      'Merge, compress, split, and sign PDFs for free. PrivaPDF processes documents in your browser without uploading them or requiring an account.'),
  ],
  '/tools': [
    tr('Semua Alat PDF dan Gambar', 'All PDF and Image Tools'),
    tr('Pilih alat untuk mengedit, mengonversi, atau melindungi PDF dan gambar. Semua pemrosesan file berlangsung di perangkatmu.',
      'Find tools to edit, convert, or protect PDFs and images. All file processing takes place on your device.'),
  ],
  '/privacy': [
    tr('Privasi dan Pemrosesan File', 'Privacy and File Processing'),
    tr('Pelajari bagaimana PrivaPDF memproses dokumen secara lokal serta apa yang disimpan browser untuk menjalankan alat PDF.',
      'Learn how PrivaPDF processes documents locally and what the browser stores to run its PDF tools.'),
  ],
  '/docs': [
    tr('Panduan Menggunakan Alat PDF', 'PDF Tools User Guide'),
    tr('Panduan PrivaPDF untuk memilih alat, memproses PDF dan gambar, serta memahami batas ukuran file.',
      'Learn how to select a tool, process PDFs and images, and check the file size limits in PrivaPDF.'),
  ],
  '/credits': [
    tr('Kredit dan Lisensi', 'Credits and Licenses'),
    tr('Lihat kode sumber, pustaka, dan lisensi yang digunakan untuk membangun PrivaPDF.',
      'See the source code, libraries, and licenses used to build PrivaPDF.'),
  ],
};

export const toolSearchNames: Record<string, string> = {
  merge: tr('Gabung PDF', 'Merge PDF'),
  'delete-pages': tr('Hapus Halaman PDF', 'Delete PDF Pages'),
  'reorder-pages': tr('Urutkan Halaman PDF', 'Reorder PDF Pages'),
  rotate: tr('Putar Halaman PDF', 'Rotate PDF Pages'),
  'page-numbers': tr('Tambah Nomor Halaman PDF', 'Add PDF Page Numbers'),
  watermark: tr('Tambah Watermark PDF', 'Watermark PDF'),
  'n-up': tr('Cetak Beberapa Halaman PDF per Lembar', 'Print PDF Pages per Sheet'),
  crop: tr('Potong Halaman PDF', 'Crop PDF Pages'),
  unlock: tr('Buka Proteksi PDF', 'Unlock PDF'),
  protect: tr('Beri Password pada PDF', 'Password Protect PDF'),
  metadata: tr('Edit Metadata PDF', 'Edit PDF Metadata'),
  'pdf-to-image': tr('Ubah PDF ke JPG atau PNG', 'Convert PDF to JPG or PNG'),
  'extract-text': tr('Ekstrak Teks dari PDF', 'Extract Text from PDF'),
  sign: tr('Tanda Tangan PDF', 'Sign PDF'),
  'fill-form': tr('Isi Formulir PDF', 'Fill PDF Forms'),
  flatten: tr('Ratakan Formulir PDF', 'Flatten PDF Forms'),
  'image-to-pdf': tr('Ubah JPG atau PNG ke PDF', 'Convert JPG or PNG to PDF'),
  'scan-document': tr('Scan Dokumen ke PDF', 'Scan Documents to PDF'),
};

const priorityTools: Record<string, [string, string]> = {
  merge: [
    tr('Gabung PDF Tanpa Upload', 'Merge PDF Without Uploading'),
    tr('Gabungkan beberapa file PDF menjadi satu. Atur urutan file atau halaman lewat pratinjau, lalu simpan hasilnya. Semua file diproses di browser.',
      'Combine multiple PDF files into one. Reorder files or individual pages in the preview, then save your PDF. Files are processed in your browser.'),
  ],
  compress: [
    tr('Kompres PDF Tanpa Upload', 'Compress PDF Without Uploading'),
    tr('Perkecil ukuran PDF di browser. Pilih kompresi ringan untuk mempertahankan teks atau kompresi yang lebih kuat untuk hasil scan.',
      'Shrink a PDF in your browser. Choose light compression to preserve selectable text or a stronger setting for scanned documents.'),
  ],
  split: [
    tr('Pisahkan PDF dan Ekstrak Halaman', 'Split PDF and Extract Pages'),
    tr('Pisahkan PDF berdasarkan halaman, rentang, atau kelompok. Simpan hasil sebagai beberapa PDF atau satu ZIP. File tetap di perangkatmu.',
      'Split a PDF by page, range, or group. Save the results as separate PDFs or in one ZIP. Your files stay on your device.'),
  ],
  sign: [
    tr('Tanda Tangan PDF Tanpa Upload', 'Sign PDF Without Uploading'),
    tr('Gambar tanda tangan atau tambahkan stempel PNG/JPG ke halaman PDF. Atur posisi dan ukurannya di browser, lalu simpan salinan PDF.',
      'Draw a signature or place a PNG/JPG stamp on a PDF. Adjust its size and position in your browser, then save a copy.'),
  ],
  ocr: [
    tr('OCR PDF Hasil Scan Bahasa Indonesia', 'OCR Scanned PDF in English and Indonesian'),
    tr('Ubah PDF hasil scan menjadi PDF yang bisa dicari atau simpan teksnya sebagai TXT. OCR bahasa Indonesia dan Inggris berjalan di browser.',
      'Make a scanned PDF searchable or save its text as TXT. English and Indonesian OCR runs in your browser.'),
  ],
};

for (const tool of tools) {
  const name = toolSearchNames[tool.id] || tool.label;
  sections[`/tools/${tool.id}`] = priorityTools[tool.id] || [name, tool.description];
}

export const pagePaths = Object.keys(sections);

export function getSeo(pathname: string) {
  const path = pagePath(pathname);
  const page = Object.hasOwn(sections, path) ? sections[path] : undefined;
  const [name, description] = page || [
    tr('Halaman Tidak Ditemukan', 'Page Not Found'),
    tr('Halaman ini tidak tersedia.', 'This page is unavailable.'),
  ];
  const href = (language: 'id' | 'en') => new URL(localizedPath(path, language), siteOrigin).href;
  const title = path === '/' ? `${brand} – ${name}` : `${name} | ${brand}`;
  const canonical = page ? href(lang) : undefined;
  const alternates = page ? { id: href('id'), en: href('en'), 'x-default': href('id') } : undefined;
  const meta: Record<string, string> = { description };

  if (canonical) {
    meta['og:title'] = title;
    meta['og:description'] = description;
    meta['og:url'] = canonical;
    meta['og:type'] = 'website';
    meta['og:site_name'] = brand;
    meta['og:locale'] = lang === 'id' ? 'id_ID' : 'en_US';
  } else {
    meta.robots = 'noindex';
  }

  const structuredData = path === '/' ? {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brand,
    url: new URL('/', siteOrigin).href,
  } : undefined;

  return { title, canonical, alternates, meta, structuredData };
}
