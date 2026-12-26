import { Link } from 'react-router-dom';
import { AppIcon } from '../components/AppIcon';
import { AppToolIcon } from '../components/AppToolIcon';
import { guides } from '../components/ToolGuide';
import { tr } from '../lib/i18n';
import { tools } from '../tools/registry';
import { LIBS } from './Credits';

export function AppDocs() {
  return <article className="app-info">
    <h1>{tr('Panduan alat', 'Tool guides')}</h1>
    {tools.filter((tool) => guides[tool.id]).map(({ id, label }) =>
      <details key={id}>
        <summary><AppToolIcon id={id} />{label}<AppIcon name="next" /></summary>
        <ol>{guides[id].steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <p>{guides[id].detail}</p>
        <Link className="app-inline" to={`/tools/${id}`}>{tr('Buka alat', 'Open tool')}<AppIcon name="arrow" /></Link>
      </details>)}
    <Link className="app-inline" to="/tools">{tr('Lihat semua alat', 'Browse all tools')}<AppIcon name="arrow" /></Link>
  </article>;
}

export function AppPrivacy() {
  return <article className="app-info">
    <h1>{tr('Privasi dan penyimpanan', 'Privacy and storage')}</h1>
    <section>
      <h2>{tr('File di perangkatmu', 'Files on your device')}</h2>
      <p>{tr('Browser memproses file di memori perangkat selama sesi aktif. PrivaPDF tidak mengunggah dokumen atau merekam isinya. Kamu bisa memakai semua alat tanpa akun.', 'Your browser processes files in device memory during the active session. PrivaPDF never uploads documents or tracks their contents. All tools work without an account.')}</p>
      <p>{tr('Perangkatmu mengelola hasil unduhan. Untuk menghapusnya, buka folder unduhan di perangkat.', 'Your device manages downloaded files. To delete them, open your downloads folder.')}</p>
    </section>
    <section>
      <h2>{tr('Draf pemindai', 'Scanner drafts')}</h2>
      <p>{tr('Draf lokal sementara memulihkan foto saat tab dimuat ulang. Draf dihapus saat kamu meninggalkan pemindai atau saat browser memberi tahu aplikasi bahwa sesi berakhir. Jika browser berhenti mendadak, draf tersisa kedaluwarsa setelah 24 jam dan dibersihkan saat pemindai dibuka kembali.', 'A temporary local draft restores photos if you reload the tab. The scanner clears it when you leave or when the browser reports the end of a session. After an abrupt shutdown, leftover drafts expire after 24 hours and are removed the next time you open the scanner.')}</p>
    </section>
    <section>
      <h2>{tr('Data di browser', 'Browser storage')}</h2>
      <p>{tr('Browser menyimpan pilihan tampilan default dan daftar alat akses cepat. Untuk mengganti tampilan default, buka menu tiga titik di kanan atas. Untuk mengembalikan pilihan awal, buka Beranda, pilih Atur, lalu Atur ulang dan Simpan.', 'Your browser stores your default view and quick access tools. Change the default view from the three-dot menu in the top right. To restore the defaults, open Home, select Customize, then Reset and Save.')}</p>
      <p>{tr('Browser juga menyimpan aset aplikasi. Saat pertama digunakan, OCR mengunduh sekitar 8 MB. Office ke PDF dan Hapus latar dengan AI memerlukan koneksi aman dan unduhan tambahan untuk mesin atau model yang dipilih.', 'The browser also caches application assets. OCR downloads about 8 MB on first use. Office to PDF and AI background removal require a secure connection and additional downloads for the selected engine or model.')}</p>
    </section>
  </article>;
}

export function AppCredits() {
  return <article className="app-info">
    <h1>{tr('Kredit dan lisensi', 'Credits and licenses')}</h1>
    <section>
      <h2>PrivaPDF</h2>
      <p>{tr('Dibuat oleh', 'Made by')} <a href="https://github.com/wannet2213">wannet2213</a> · AGPL-3.0-or-later</p>
      <a className="app-inline" href="https://github.com/wannet2213/privapdf">{tr('Kode sumber', 'Source code')}<AppIcon name="arrow" /></a>
    </section>
    <section>
      <h2>{tr('Proyek sumber terbuka', 'Open source projects')}</h2>
      {LIBS.map(([name, url, license, role]) => <a key={name} href={url} className="app-library">
        <div><strong>{name}</strong><small>{tr(...role)}</small></div><span>{license}</span>
      </a>)}
    </section>
  </article>;
}
