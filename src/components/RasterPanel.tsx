import { useState } from 'react';
import { tr } from '../lib/i18n';
import type { RasterMode } from '../lib/image-pdf';

export function RasterPanel({ gray, busy, run }: { gray: boolean; busy: boolean;
  run: (dpi: number, mode: RasterMode, threshold: number) => void }) {
  const [dpi, setDpi] = useState(150);
  const [mono, setMono] = useState(false);
  const [threshold, setThreshold] = useState(160);
  return <div className="split-panel">
    <div className="tool-form">
      {gray && <label className="tool-form-field"><span className="tool-form-label">{tr('Mode warna','Color mode')}</span>
        <select className="tool-form-input" value={mono ? 'mono' : 'gray'} onChange={e => setMono(e.target.value === 'mono')}>
          <option value="gray">{tr('Abu-abu','Grayscale')}</option>
          <option value="mono">{tr('Hitam putih kontras tinggi','High-contrast black and white')}</option>
        </select>
      </label>}
      {mono && <label className="tool-form-field">{tr('Ambang hitam','Black threshold')} · {threshold}
        <input type="range" min={1} max={254} value={threshold} onChange={e => setThreshold(Number(e.target.value))} />
        <small>{tr('Geser ke kanan agar lebih banyak bagian menjadi hitam.', 'Move right to turn more pixels black.')}</small>
      </label>}
      <label className="tool-form-field"><span className="tool-form-label">{tr('Resolusi cetak','Print resolution')}</span>
        <select className="tool-form-input" value={dpi} onChange={e => setDpi(Number(e.target.value))}>
          {[72,96,150,200,300,600].map(n => <option key={n} value={n}>{n} DPI</option>)}
        </select>
      </label>
      <p className="split-hint">{tr('Setiap halaman menjadi gambar. Tautan dan formulir tidak lagi aktif. Teks masih bisa dibaca dengan OCR. DPI tinggi membutuhkan lebih banyak memori dan bisa memperbesar file.',
        'Each page becomes an image. Links and forms stop working. OCR can still recover text. Higher DPI uses more memory and may increase file size.')}</p>
    </div>
    <button className="primary" disabled={busy} onClick={() => run(dpi, gray ? mono ? 'mono' : 'gray' : 'color', threshold)}>
      {busy ? tr('Memproses…','Processing…') : tr('Ubah dan unduh PDF','Convert and download PDF')}
    </button>
  </div>;
}
