import { tr } from '../lib/i18n';

export function PrivacyContent() {
  return <>
    <section>
      <h2>{tr('File di perangkatmu', 'Files on your device')}</h2>
      <p>{tr('PrivaPDF memproses file di memori browser selama kamu bekerja. Dokumen dan isinya tidak dikirim ke server. Semua alat bisa kamu gunakan tanpa akun.', 'PrivaPDF works with files in your browser\'s memory. It never sends your documents or their contents to a server. You can use every tool without an account.')}</p>
      <p>{tr('File yang sudah kamu unduh tetap tersimpan di perangkat. Untuk menghapusnya, buka folder unduhan.', 'Files you download stay on your device. You can delete them from your downloads folder.')}</p>
    </section>
    <section>
      <h2>{tr('Draf hasil scan', 'Scan drafts')}</h2>
      <p>{tr('Pemindai menyimpan draf di perangkat agar foto bisa dipulihkan jika tab dimuat ulang. PrivaPDF menghapus draf saat kamu keluar dari pemindai atau saat browser memberi tahu bahwa sesi berakhir. Jika browser tiba-tiba tertutup, draf yang tertinggal kedaluwarsa setelah 24 jam. Draf yang sudah kedaluwarsa akan dihapus saat kamu membuka pemindai lagi.', 'The scanner saves a draft on your device so you can recover your photos if the tab reloads. PrivaPDF deletes the draft when you leave the scanner or your browser signals that the session has ended. If your browser closes unexpectedly, any remaining draft expires after 24 hours. The next time you open the scanner, it clears expired drafts.')}</p>
    </section>
    <section>
      <h2>{tr('Yang disimpan browser', 'What your browser saves')}</h2>
      <p>{tr('Browser mengingat pilihan bahasa, tampilan bawaan, dan alat pilihanmu. Untuk mengganti bahasa atau tampilan bawaan, buka menu tiga titik di kanan atas. Untuk mengembalikan daftar Akses cepat seperti semula, buka Beranda di tampilan aplikasi, pilih Atur, lalu Atur ulang dan Simpan.', 'Your browser remembers your language, default view, and Quick access tools. Use the three-dot menu at the top right to change the language or default view. To restore the original shortcuts, go to Home in app view, select Customize, then Reset and Save.')}</p>
      <p>{tr('Browser juga menyimpan file pendukung agar tidak perlu mengunduhnya setiap kali. Saat pertama dipakai, OCR mengunduh sekitar 8 MB. Office ke PDF dan Hapus latar dengan AI juga mengunduh program atau model yang diperlukan.', 'Your browser also caches the files these tools need. OCR downloads about 8 MB the first time you use it. Office to PDF and AI background removal download additional software or models as needed.')}</p>
    </section>
    <section>
      <h2>{tr('Unduhan saat pertama kali memakai alat', 'What your browser downloads')}</h2>
      <p>{tr('Office ke PDF memerlukan HTTPS atau localhost. Browser mengunduh LibreOffice dari situs ini. Ukuran aslinya sekitar 237 MB, atau sekitar 50 MB jika server menggunakan kompresi Brotli.', 'Office to PDF requires HTTPS or localhost. Your browser downloads LibreOffice from this site. The download is about 237 MB, or about 50 MB if the server uses Brotli compression.')}</p>
      <p>{tr('Untuk menghapus latar dengan AI, browser mengunduh satu dari empat model (sekitar 4 hingga 168 MB) dan program ONNX (biasanya sekitar 11 MB). Jika situs ini tidak menyediakan file untuk suatu alat, kamu tetap bisa memakai alat lain.', 'For AI background removal, your browser downloads one of four models (about 4 to 168 MB) and the ONNX runtime (usually about 11 MB). If this site is missing the files for one tool, you can still use the others.')}</p>
    </section>
  </>;
}

export function Privacy() {
  return <div className="page prose">
    <div className="eyebrow">{tr('Privasi dan penyimpanan', 'Privacy and storage')}</div>
    <h1>{tr('File kamu tetap', 'Your files stay')}<br /><em>{tr('di perangkatmu', 'on your device')}</em></h1>
    <PrivacyContent />
  </div>;
}
