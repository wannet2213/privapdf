import { lang, tr } from './i18n';
import { localizedPath, pagePath } from './page-language';
import { tools } from '../tools/registry';

export const siteOrigin = import.meta.env.VITE_SITE_URL || 'https://privapdf.my.id';
const brand = 'PrivaPDF';

const sections: Record<string, [string, string]> = {
  '/': [
    tr('Alat PDF Gratis Tanpa Unggah File', 'Free PDF Tools That Work in Your Browser'),
    tr('Gabungkan, pisahkan, kompres, atau tanda tangani PDF langsung di browser. Gratis, tanpa akun, dan file tetap di perangkatmu.',
      'Merge, split, compress, and sign PDFs for free in your browser. Your files stay on your device. No account needed.'),
  ],
  '/tools': [
    tr('Semua Alat PDF dan Gambar', 'All PDF and Image Tools'),
    tr('Edit PDF, ubah format gambar, atau lindungi dokumen dengan kata sandi. Semua file diproses di perangkatmu.',
      'Edit PDFs, convert images, and protect documents with a password. Your browser processes every file on your device.'),
  ],
  '/privacy': [
    tr('Privasi dan Penyimpanan File', 'Privacy and File Storage'),
    tr('Cari tahu di mana PrivaPDF memproses file, kapan draf scan dihapus, dan apa saja yang disimpan browser.',
      'Find out where PrivaPDF processes your files, when it deletes scan drafts, and what your browser saves.'),
  ],
  '/docs': [
    tr('Panduan PrivaPDF', 'PrivaPDF Guide'),
    tr('Pelajari cara mengolah PDF dan gambar, memilih format file, dan menyimpan hasilnya di perangkatmu.',
      'Learn how to work with PDFs and images, choose a file format, and save the results on your device.'),
  ],
  '/credits': [
    tr('Kredit dan Lisensi', 'Credits and Licenses'),
    tr('Lihat kode sumber PrivaPDF serta daftar pustaka dan lisensinya.',
      'Explore the PrivaPDF source code and the libraries and licenses behind it.'),
  ],
};

const priorityTools: Record<string, [string, string]> = {
  merge: [
    tr('Gabungkan PDF Tanpa Unggah File', 'Merge PDFs in Your Browser'),
    tr('Atur urutan file atau halaman di pratinjau, lalu gabungkan semuanya menjadi satu PDF. File tetap di perangkatmu.',
      'Arrange files or pages in the preview and merge them into one PDF. Your files stay on your device.'),
  ],
  compress: [
    tr('Kompres PDF Tanpa Unggah File', 'Compress PDFs in Your Browser'),
    tr('Perkecil ukuran PDF di browser. Pilih Ringan agar teks tetap bisa dipilih atau coba Sedang dan Kuat untuk hasil scan.',
      'Shrink your PDF in the browser. Choose Light to keep text selectable or try Medium or Strong for scans.'),
  ],
  split: [
    tr('Pisahkan PDF dan Ekstrak Halaman', 'Split PDF and Extract Pages'),
    tr('Pisahkan PDF per halaman, rentang, atau kelompok. Unduh hasilnya sebagai PDF terpisah atau dalam satu ZIP.',
      'Split a PDF by page, range, or group. Download separate PDFs or save them together in a ZIP file.'),
  ],
  sign: [
    tr('Tanda Tangani PDF di Browser', 'Sign PDFs in Your Browser'),
    tr('Buat tanda tangan atau pilih gambar stempel PNG atau JPG. Atur letak dan ukurannya, lalu simpan salinan PDF.',
      'Draw your signature or choose a PNG or JPG stamp. Adjust its position and size, then save a copy of the PDF.'),
  ],
  ocr: [
    tr('OCR untuk PDF Bahasa Indonesia dan Inggris', 'OCR for Scanned PDFs in English and Indonesian'),
    tr('Cari dan salin teks bahasa Indonesia atau Inggris dari PDF hasil scan. Kamu juga bisa mengunduh teksnya sebagai file TXT.',
      'Search and copy Indonesian or English text in scanned PDFs, or download the text as a TXT file.'),
  ],
};

for (const tool of tools) {
  const name = tool.searchName || tool.label;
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
