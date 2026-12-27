import { useState, type ReactNode } from 'react';
import type { PageOperation } from '../engine/types';
import { papers } from '../engines/page-tools';
import { tr } from '../lib/i18n';
import { ToolOptionsForm, type Field } from './ToolOptionsForm';
import { guides } from './ToolGuide';

const resize: Field[] = [
  { name: 'paper', type: 'select', label: tr('Ukuran kertas', 'Paper size'), default: 'A4',
    options: Object.entries(papers).map(([value, [w, h]]) => ({ value, label: value + ' · ' + w + ' × ' + h + ' mm' })) },
  { name: 'orientation', type: 'select', label: tr('Orientasi', 'Orientation'), default: 'auto', options: [
    { value: 'auto', label: tr('Ikuti setiap halaman', 'Match each page') },
    { value: 'portrait', label: tr('Tegak', 'Portrait') },
    { value: 'landscape', label: tr('Mendatar', 'Landscape') },
  ] },
];
const split: Field[] = [
  { name: 'layout', type: 'select', label: tr('Pola potong', 'Split layout'), default: 'auto', options: [
    { value: 'auto', label: tr('Otomatis · bagi sisi panjang', 'Auto · halve the longer side') },
    { value: 'columns', label: tr('Kiri dan kanan', 'Left and right') },
    { value: 'rows', label: tr('Atas dan bawah', 'Top and bottom') },
    { value: 'grid', label: tr('Empat bagian (2 × 2)', 'Four quarters (2 × 2)') },
  ] },
];
const header: Field[] = [
  { name: 'header', label: tr('Teks atas', 'Header'), type: 'text', placeholder: tr('Contoh: Rahasia', 'Example: Confidential') },
  { name: 'footer', label: tr('Teks bawah', 'Footer'), type: 'text', placeholder: '{date} · {page}/{pages}' },
  { name: 'align', label: tr('Perataan', 'Alignment'), type: 'select', default: 'center', options: [
    { value: 'left', label: tr('Kiri', 'Left') }, { value: 'center', label: tr('Tengah', 'Center') },
    { value: 'right', label: tr('Kanan', 'Right') },
  ] },
  { name: 'size', label: tr('Ukuran huruf (pt)', 'Font size (pt)'), type: 'number', default: 11, min: 6, max: 48 },
];

type Props = {
  operation: PageOperation; count: number; busy: boolean; appMode: boolean;
  extra: ReactNode; hasExtra: boolean; run: (options: Record<string, unknown>) => void;
};

export function PageToolsPanel({ operation, count, busy, appMode, extra, hasExtra, run }: Props) {
  const [kind, setKind] = useState('blank');
  const [position, setPosition] = useState('1');
  const [amount, setAmount] = useState('1');
  if (operation === 'insert-pages') return <form className="split-panel" onSubmit={e => {
    e.preventDefault();
    run({ kind, position: Number(position), count: Number(amount) });
  }}>
    <div className="tool-form">
      <label className="tool-form-field"><span className="tool-form-label">{tr('Jenis sisipan', 'Insert')}</span>
        <select className="tool-form-input" value={kind} onChange={e => setKind(e.target.value)}>
          <option value="blank">{tr('Halaman kosong', 'Blank pages')}</option>
          <option value="lined">{tr('Halaman bergaris', 'Lined pages')}</option>
          <option value="pdf">{tr('PDF lain', 'Another PDF')}</option>
        </select>
      </label>
      {kind === 'pdf' ? extra : <label className="tool-form-field"><span className="tool-form-label">{tr('Jumlah halaman baru', 'Number of new pages')}</span>
        <input className="tool-form-input" type="number" required min={1} max={100} value={amount} onChange={e => setAmount(e.target.value)} />
      </label>}
      <label className="tool-form-field"><span className="tool-form-label">{tr('Nomor halaman baru pertama', 'Start new pages at')}</span>
        <input className="tool-form-input" type="number" required min={1} max={count+1} value={position} onChange={e => setPosition(e.target.value)} />
      </label>
      <p className="split-hint">{tr(`Pilih 1 untuk awal, ${count + 1} untuk akhir, atau nomor halaman yang ingin kamu geser ke belakang.`,
        `Use 1 for the beginning, ${count + 1} for the end, or enter a page number to insert before it.`)}</p>
    </div>
    <button className="primary" disabled={busy || (kind === 'pdf' && !hasExtra)}>{tr('Sisipkan dan unduh PDF', 'Insert and download PDF')}</button>
  </form>;

  const fields = operation === 'resize' ? resize : operation === 'split-page' ? split : operation === 'header-footer' ? header : [];
  const labels = {
    resize: tr('Ubah ukuran dan unduh', 'Resize and download'),
    'split-page': tr('Bagi halaman dan unduh', 'Split pages and download'),
    'header-footer': tr('Tambahkan teks dan unduh', 'Add text and download'),
    reverse: tr('Balik urutan dan unduh', 'Reverse and download'),
    repair: tr('Perbaiki dan unduh PDF', 'Repair and download PDF'),
  };
  return <ToolOptionsForm expandChoices={appMode} fields={fields} onProcess={run} busy={busy} submitLabel={labels[operation]}>
    {operation === 'reverse' && <p className="pdf-order">{count === 1 ? tr('Hanya ada satu halaman.', 'This PDF has only one page.')
      : [count, ...(count > 3 ? [count - 1, '…'] : count === 3 ? [2] : []), 1].join(' → ')}</p>}
    {operation === 'header-footer' && <p className="split-hint">{tr('Gunakan {date} untuk tanggal, {page} untuk nomor halaman, dan {pages} untuk jumlah halaman.', 'Use {date} for today’s date, {page} for the page number, and {pages} for the page count.')}</p>}
    <p className="split-hint">{guides[operation].detail}</p>
  </ToolOptionsForm>;
}
