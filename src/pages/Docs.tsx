import { Link } from 'react-router-dom';
import { tr } from '../lib/i18n';

export function Docs() {
  return <div className="page prose">
    <div className="eyebrow">{tr('Panduan PrivaPDF', 'PrivaPDF guide')}</div>
    <h1>{tr('Mengolah PDF', 'Working with PDFs')}<br /><em>{tr('dan gambar', 'and images')}</em></h1>
    <h2>{tr('Mulai dari mana?', 'Getting started')}</h2>
    <p>{tr('Buka ', 'Open ')}<Link to="/tools">{tr('Semua alat', 'All tools')}</Link>
      {tr(' dan cari pekerjaan yang ingin kamu lakukan, misalnya “gabung PDF” atau “hapus latar”. Kamu bisa mencari dalam bahasa Indonesia atau Inggris. Pilih alatnya, lalu buka file dari perangkatmu.', ' and search for a task such as “merge PDF” or “remove background”. You can search in English or Indonesian. Choose a tool, then select a file on your device.')}</p>
    <h2>{tr('Format dan ukuran file', 'File formats and limits')}</h2>
    <p>{tr('Gunakan file PDF untuk menggabungkan, memisahkan, atau memutar halaman. Gambar ke PDF menerima PNG dan JPEG. Untuk menyimpan tiap halaman sebagai PNG atau JPEG, pilih PDF ke gambar.', 'Use PDFs to merge, split, or rotate pages. Image to PDF accepts PNG and JPEG files. To save each PDF page as a PNG or JPEG, choose PDF to image.')}</p>
    <p>{tr('Batas umumnya 50 MB per file. Jika alat menerima beberapa file, kamu bisa memilih hingga 10 file dengan ukuran total 120 MB. Ekstrak lampiran bisa membuka satu PDF hingga 120 MB.', 'Most tools accept files up to 50 MB each. When a tool accepts multiple files, you can choose up to 10 files totaling 120 MB. Extract attachments accepts a single PDF up to 120 MB.')}</p>
    <h2>{tr('Menyimpan hasil', 'Saving your work')}</h2>
    <p>{tr('Setelah selesai, cari file di folder unduhan browser. Jika kamu memakai perangkat bersama, hapus file pribadi dari folder itu sebelum pergi. ', 'Look in your browser’s downloads folder for the finished file. On a shared device, delete any personal files from that folder before you leave. ')}
      <Link to="/privacy">{tr('Pelajari cara PrivaPDF menyimpan file dan draf.', 'Learn how PrivaPDF handles files and drafts.')}</Link></p>
  </div>;
}
