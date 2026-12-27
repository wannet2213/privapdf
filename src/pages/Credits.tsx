import { tr } from '../lib/i18n';

export const LIBS: [name: string, url: string, license: string, role: [string, string]][] = [
  ['pdf-lib', 'https://github.com/Hopding/pdf-lib', 'MIT', ['Membuat dan mengedit PDF', 'Creating and editing PDFs']],
  ['@pdf-lib/fontkit', 'https://github.com/Hopding/fontkit', 'MIT', ['Font TTF dan OTF pilihanmu', 'Custom TTF and OTF fonts']],
  ['PDF.js', 'https://github.com/mozilla/pdf.js', 'Apache-2.0', ['Menampilkan halaman dan mengambil teks PDF', 'Displaying PDF pages and extracting text']],
  ['pdfstudio (qpdf WASM)', 'https://github.com/fayazara/pdfstudio', 'Apache-2.0', ['Mengenkripsi, membuka proteksi, dan menulis ulang PDF', 'Encrypting, unlocking, and rewriting PDFs']],
  ['LibreOffice (libreoffice-document-converter)', 'https://github.com/matbeedotcom/libreoffice-document-converter', 'MPL-2.0', ['Office ke PDF', 'Office to PDF']],
  ['Marked', 'https://github.com/markedjs/marked', 'MIT', ['Membaca Markdown', 'Parsing Markdown']],
  ['PKI.js', 'https://github.com/PeculiarVentures/PKI.js', 'BSD-3-Clause', ['Memeriksa tanda tangan CMS', 'Checking CMS signatures']],
  ['ASN1.js', 'https://github.com/PeculiarVentures/ASN1.js', 'BSD-3-Clause', ['Membaca data sertifikat', 'Parsing certificate data']],
  ['Papa Parse', 'https://github.com/mholt/PapaParse', 'MIT', ['Membaca tabel CSV', 'Reading CSV tables']],
  ['tesseract.js', 'https://github.com/naptha/tesseract.js', 'Apache-2.0', ['OCR', 'OCR']],
  ['tessdata (@tesseract.js-data)', 'https://github.com/naptha/tessdata', 'MIT', ['Data bahasa OCR', 'OCR language data']],
  ['@imgly/background-removal', 'https://github.com/imgly/background-removal-js', 'AGPL-3.0', ['Model ISNet dan acuan pengolahan gambar', 'ISNet models and image processing reference']],
  ['rembg / U²-Net', 'https://github.com/danielgatis/rembg', 'Apache-2.0', ['Model u2netp untuk menghapus latar', 'u2netp background removal model']],
  ['ONNX Runtime Web', 'https://github.com/microsoft/onnxruntime', 'MIT', ['Menjalankan model AI di browser', 'Running AI models in the browser']],
  ['fflate', 'https://github.com/101arrowz/fflate', 'MIT', ['Arsip ZIP', 'ZIP archives']],
  ['React & React Router', 'https://github.com/facebook/react', 'MIT', ['Antarmuka', 'User interface']],
  ['DM Sans, DM Mono, Playfair Display, Nunito', 'https://fonts.google.com', 'OFL-1.1', ['Font', 'Fonts']],
];

export function Credits() {
  return <div className="page prose">
    <div className="eyebrow">{tr('Tentang PrivaPDF', 'About PrivaPDF')}</div>
    <h1>{tr('Kredit dan', 'Credits and')}<br /><em>{tr('lisensi', 'licenses')}</em></h1>
    <p>{tr('PrivaPDF dibuat oleh', 'PrivaPDF was created by')} <a href="https://github.com/wannet2213" target="_blank" rel="noreferrer">wannet2213</a>. {tr('Kode sumbernya tersedia di', 'The source code is available at')} <a href="https://github.com/wannet2213/privapdf" target="_blank" rel="noreferrer">github.com/wannet2213/privapdf</a> {tr('dengan lisensi AGPL-3.0-or-later.', 'under the AGPL-3.0-or-later license.')}</p>
    <h2>{tr('Proyek sumber terbuka yang kami gunakan', 'Open source projects we use')}</h2>
    <ul>{LIBS.map(([name, url, license, role]) => <li key={name}><a href={url} target="_blank" rel="noreferrer">{name}</a> ({license}) · {tr(...role)}</li>)}</ul>
    <p>{tr('Terima kasih kepada semua yang mengembangkan dan merawat proyek-proyek ini.', 'Thank you to everyone who builds and maintains these projects.')}</p>
  </div>;
}
