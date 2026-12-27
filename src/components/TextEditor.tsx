import { useState } from 'react';
import { tr } from '../lib/i18n';
import type { papers } from '../engines/page-tools';
import { safeName } from '../lib/validation';
import { PageViewer } from './PageViewer';
import { PDFDocument } from 'pdf-lib';

export function TextEditor() {
  const [text, setText] = useState('');
  const [name, setName] = useState('document');
  const [format, setFormat] = useState('md');
  const [paper, setPaper] = useState<keyof typeof papers>('A4');
  const [size, setSize] = useState(12);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{ bytes: ArrayBuffer; count: number }>();
  const [page, setPage] = useState(0);

  async function exportText(view: boolean) {
    setBusy(true);
    setError('');
    try {
      const { writePdf } = await import('../engines/write-pdf');
      const { bytes, missing } = await writePdf(text, format === 'md', paper, size);
      if (missing) setError(tr('Font belum mendukung karakter berikut', 'The font does not support these characters') + ' · ' + missing);
      if (view) {
        setPage(0);
        setPreview({ bytes, count: (await PDFDocument.load(bytes)).getPageCount() });
      } else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        link.download = safeName(name.trim().replace(/\.pdf$/i, '')) + '.pdf';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      }
    } catch (e) { setError(e instanceof Error ? e.message : tr('Gagal membuat PDF.', 'Could not create PDF.')); }
    finally { setBusy(false); }
  }
  return <div className="text-studio">
    <div className="pdf-bar">
      <label>{tr('Nama file', 'Filename')}<input className="tool-form-input" value={name} onChange={e => setName(e.target.value)} /></label>
      <label>Format<select className="tool-form-input" value={format} onChange={e => setFormat(e.target.value)}>
        <option value="md">Markdown</option><option value="txt">{tr('Teks biasa','Plain text')}</option>
      </select></label>
      <label>{tr('Kertas','Paper')}<select className="tool-form-input" value={paper} onChange={e => setPaper(e.target.value as keyof typeof papers)}>
        {['A4','F4 / Folio','Letter','Legal','A5'].map(p => <option key={p}>{p}</option>)}
      </select></label>
      <label>{tr('Huruf','Type size')}<select className="tool-form-input" value={size} onChange={e => setSize(Number(e.target.value))}>
        {[10,11,12,14,16].map(n => <option key={n} value={n}>{n} pt</option>)}
      </select></label>
    </div>
    <textarea className="tool-form-input" value={text} onChange={e => setText(e.target.value)} rows={15}
      aria-label={tr('Isi dokumen','Document text')} placeholder={format === 'md' ? tr('# Judul dokumen\n\nTulis paragraf, **teks tebal**, atau daftar di sini.','# Document title\n\nWrite paragraphs, **bold text**, or lists here.') : tr('Ketik atau tempel teks…','Type or paste text…')} />
    <div className="pdf-actions">
      <button className="ghost-btn" disabled={busy} onClick={() => document.getElementById('import-text')?.click()}>{tr('Buka TXT atau MD','Open TXT or MD')}</button>
      <input hidden id="import-text" type="file" accept=".txt,.md,.markdown" onChange={async e => {
        const file = e.target.files?.[0]; e.target.value = '';
        if (!file) return;
        if (file.size > 1024 ** 2) { setError(tr('Pilih file hingga 1 MB.', 'Choose a file up to 1 MB.')); return; }
        try {
          setText(await file.text()); setFormat(/\.txt$/i.test(file.name) ? 'txt' : 'md');
          setName(file.name.replace(/\.[^.]+$/, '')); setError('');
        } catch { setError(tr('File tidak bisa dibaca.', 'Could not read this file.')); }
      }} />
      <button className="ghost-btn" disabled={!text.trim() || busy} onClick={() => exportText(true)}>{tr('Pratinjau','Preview')}</button>
      <button className="primary" disabled={!text.trim() || busy} onClick={() => exportText(false)}>{tr('Unduh PDF','Download PDF')}</button>
    </div>
    {error && <p role="alert">{error}</p>}
    {preview && <PageViewer bytes={preview.bytes} pageNumber={page} totalPages={preview.count}
      onClose={() => setPreview(undefined)} onPageChange={setPage} />}
  </div>;
}
