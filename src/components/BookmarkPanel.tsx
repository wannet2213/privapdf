import { useEffect, useState } from 'react';
import { runJob } from '../engine/engine-client';
import { uid } from '../lib/uid';
import { readBookmarks, type Bookmark } from '../engines/bookmarks';
import { tr } from '../lib/i18n';

export function BookmarkPanel({ bytes, download }: { bytes: ArrayBuffer; download: (output: ArrayBuffer) => void }) {
  const [count, setCount] = useState<number>();
  const [rows, setRows] = useState<Bookmark[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let current = true;
    void readBookmarks(bytes).then(result => {
      if (current) { setCount(result.doc.getPageCount()); setRows(result.rows); }
    }).catch(() => { if (current) setError(tr('PDF tidak bisa dibuka. Periksa proteksi dan struktur file.', 'Check PDF protection and file structure.')); });
    return () => { current = false; };
  }, [bytes]);
  if (count === undefined) return <p role="status">{error || tr('Membaca daftar isi…', 'Reading bookmarks…')}</p>;
  function update(index: number, values: Partial<Bookmark>) {
    setRows(rows.map((row, i) => i === index ? { ...row, ...values } : row));
  }
  function changeLevel(index: number, delta: number) {
    const next = rows.slice();
    for (let i = index; i < rows.length && (i === index || rows[i].depth > rows[index].depth); i++) {
      next[i] = { ...rows[i], depth: rows[i].depth + delta };
    }
    setRows(next);
  }
  return <form className="outline-editor" onSubmit={async e => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const [out] = await runJob({ operation: 'bookmarks', jobId: uid(), inputs: [bytes], options: { rows } }, () => {});
      download(out);
    } catch (e) { setError(e instanceof Error ? e.message : tr('Gagal menyimpan.', 'Could not save.')); }
    finally { setBusy(false); }
  }}>
    <p className="split-hint">{tr(`${count} halaman. Gunakan panah untuk membuat subjudul atau mengembalikannya ke tingkat sebelumnya.`,
      `${count} pages. Use the arrows to nest a bookmark or move it up a level.`)}</p>
    {!rows.length && <p>{tr('Belum ada penanda buku.', 'No bookmarks yet.')}</p>}
    {rows.map((row, i) => <div className="outline-row" key={i} style={{ marginInlineStart: Math.min(row.depth * 14, 70) }}>
      <label>{tr('Judul','Title')} {i + 1}<input required className="tool-form-input" value={row.title}
        onChange={e => update(i, { title: e.target.value })} /></label>
      <label>{tr('Halaman','Page')}<input type="number" className="tool-form-input" min={1} max={count}
        required={row.initial !== 0} value={row.page || ''} placeholder={tr('Asli','Original')}
        onChange={e => update(i, { page: Number(e.target.value) })} /></label>
      <div className="pdf-actions">
        <button type="button" className="ghost-btn" disabled={!row.depth} aria-label={tr('Naik tingkat','Outdent')} onClick={() => changeLevel(i,-1)}>←</button>
        <button type="button" className="ghost-btn" disabled={!i || row.depth > rows[i-1].depth} aria-label={tr('Jadikan subjudul','Indent')} onClick={() => changeLevel(i,1)}>→</button>
        <button type="button" className="ghost-btn" aria-label={tr('Sisipkan setelah penanda', 'Insert after bookmark')} onClick={() => {
          let end = i + 1;
          while (end < rows.length && rows[end].depth > row.depth) end++;
          const item = { title: '', page: Math.min(count, row.page + 1), depth: row.depth };
          setRows([...rows.slice(0, end), item, ...rows.slice(end)]);
        }}>＋</button>
        <button type="button" className="ghost-btn" aria-label={tr('Hapus penanda','Delete bookmark')} onClick={() => {
          const next = rows.slice();
          for (let j = i+1; j < rows.length && rows[j].depth > row.depth; j++) next[j] = { ...rows[j], depth: rows[j].depth-1 };
          next.splice(i, 1); setRows(next);
        }}>×</button>
      </div>
    </div>)}
    <div className="pdf-actions">
      <button type="button" className="ghost-btn" disabled={busy} onClick={() => setRows([...rows,
        { title: '', depth: 0, page: Math.min(count, (rows.at(-1)?.page ?? 0) + 1) }])}>＋ {tr('Tambah penanda','Add bookmark')}</button>
      <button className="primary" disabled={busy}>{tr('Simpan PDF','Save PDF')}</button>
    </div>
    {error && <p role="alert">{error}</p>}
  </form>;
}
