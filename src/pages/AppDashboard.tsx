import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ToolSearch } from '../components/ToolSearch';
import { AppIcon } from '../components/AppIcon';
import { AppToolIcon } from '../components/AppToolIcon';
import { ToolIcon } from '../components/ToolIcon';
import { tr } from '../lib/i18n';
import { searchTools, tools } from '../tools/registry';

const defaults = ['merge', 'split', 'compress', 'sign', 'image-to-pdf', 'office-to-pdf'];
const quickKey = 'privapdf.quickTools';
const byId = new Map(tools.map((tool) => [tool.id, tool]));

const categories = [
  { label: tr('Semua', 'All'), ids: undefined },
  { label: tr('Halaman PDF', 'PDF pages'), ids: ['merge', 'split', 'delete-pages', 'reorder-pages', 'rotate', 'crop', 'n-up', 'resize', 'split-page', 'insert-pages', 'reverse'] },
  { label: tr('Edit dan isi formulir', 'Edit and fill forms'), ids: ['annotate', 'bookmarks', 'header-footer', 'page-numbers', 'watermark', 'metadata', 'edit-text', 'sign', 'fill-form', 'flatten'] },
  { label: tr('Konversi dan pemindaian', 'Convert and scan'), ids: ['pdf-to-image', 'image-to-pdf', 'office-to-pdf', 'scan-document', 'ocr', 'extract-text', 'text-to-pdf', 'grayscale', 'flatten-image'] },
  { label: tr('Periksa PDF', 'Review PDFs'), ids: ['compare', 'repair', 'pdf-info', 'verify-signature'] },
  { label: tr('Lampiran', 'Attachments'), ids: ['attach-files', 'extract-attachments'] },
  { label: tr('Gambar', 'Images'), ids: ['extract-images', 'image-toolkit', 'image-watermark', 'remove-bg'] },
  { label: tr('Kompresi dan privasi', 'Compression and privacy'), ids: ['compress', 'unlock', 'protect', 'redact', 'sanitize'] },
];

function QuickTools() {
  const [shortcuts, setShortcuts] = useState(defaults);
  const [draft, setDraft] = useState(defaults);
  const [temporary, setTemporary] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(quickKey) || 'null');
      if (Array.isArray(saved) && saved.length && saved.length <= defaults.length &&
          new Set(saved).size === saved.length && saved.every((id) => byId.has(id))) setShortcuts(saved);
    } catch { /* Storage is optional. */ }
  }, []);

  function save() {
    setShortcuts(draft);
    try {
      localStorage.setItem(quickKey, JSON.stringify(draft));
      setTemporary(false);
    } catch { setTemporary(true); }
    dialog.current?.close();
  }

  return <section className="app-quick">
    <div className="app-row">
      <h2>{tr('Akses cepat', 'Quick access')}</h2>
      <button className="app-inline" onClick={() => {
        setDraft(shortcuts);
        dialog.current?.showModal();
      }}><AppIcon name="edit" />{tr('Atur', 'Customize')}</button>
    </div>
    <div className="app-shortcuts">{shortcuts.map((id) =>
      <Link to={`/tools/${id}`} key={id}><AppToolIcon id={id} />{byId.get(id)!.label}</Link>)}
    </div>
    {temporary && <p role="status">{tr('Browser tidak bisa menyimpan pilihanmu. Perubahan ini hanya berlaku selama halaman terbuka.', 'Your browser couldn\'t save your choices. They\'ll last until you leave this page.')}</p>}
    <dialog ref={dialog} aria-labelledby="app-custom-title" className="app-custom">
      <div className="app-row">
        <h2 id="app-custom-title">{tr('Atur akses cepat', 'Customize quick access')}</h2>
        <button className="app-inline" aria-label={tr('Batal', 'Cancel')} onClick={() => dialog.current?.close()}><AppIcon name="close" /></button>
      </div>
      <p>{tr('Pilih hingga enam alat yang sering kamu pakai.', 'Choose up to six tools you use often.')} <strong>{draft.length} / {defaults.length}</strong></p>
      <div className="app-picks">{tools.map(({ id, label }) => {
        const selected = draft.includes(id);
        return <button key={id} aria-pressed={selected} disabled={!selected && draft.length >= defaults.length}
          onClick={() => setDraft(selected ? draft.filter((item) => item !== id) : [...draft, id])}>
          <AppToolIcon id={id} />{label}{selected && <AppIcon name="check" />}
        </button>;
      })}</div>
      <div className="app-row">
        <button className="app-inline" onClick={() => setDraft(defaults)}>{tr('Atur ulang', 'Reset')}</button>
        <button className="app-button" disabled={!draft.length} onClick={save}>{tr('Simpan', 'Save')}</button>
      </div>
    </dialog>
  </section>;
}

export function AppHome() {
  return <>
    <section className="app-banner">
      <div>
        <h1>{tr('Scan dokumen ke PDF', 'Scan documents to PDF')}</h1>
        <p>{tr('Foto tiap halaman, sesuaikan sudutnya, lalu simpan semuanya dalam satu PDF.', 'Photograph each page, adjust the corners, and save everything in one PDF.')}</p>
        <Link className="app-button" to="/tools/scan-document"><ToolIcon id="scan-document" />{tr('Buka pemindai', 'Open scanner')}</Link>
      </div>
      <img src="/scan-illustration.webp" alt="" />
    </section>
    <QuickTools />
    <AppTools home />
  </>;
}

export function AppTools({ home = false }: { home?: boolean }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(0);
  const results = searchTools(search, categories[category].ids);

  return <section className="app-catalog">
    <div className="app-row">
      {home ? <h2><Link to="/tools">{tr('Semua alat', 'All tools')} <AppIcon name="next" /></Link></h2>
        : <h1>{tr('Semua alat', 'All tools')}</h1>}
      <ToolSearch className="app-search" value={search} onChange={setSearch} />
    </div>
    <div className="app-filters" role="group" aria-label={tr('Kategori alat', 'Tool categories')}>
      {categories.map(({ label }, index) => <button key={label} aria-pressed={category === index}
        onClick={() => setCategory(index)}>{label}</button>)}
    </div>
    <span className="app-hidden" role="status">{tr(`${results.length} alat`, `${results.length} ${results.length === 1 ? 'tool' : 'tools'}`)}</span>
    {results.length ? <div className="app-results">
      {results.map((tool) => <Link key={tool.id} to={`/tools/${tool.id}`}>
        <AppToolIcon id={tool.id} />
        <div><h3>{tool.label}</h3><p>{tool.description}</p></div>
        <AppIcon name="next" />
      </Link>)}
    </div> : <p className="app-empty">{tr('Alat tidak ditemukan. Coba kata kunci atau kategori lain.', 'No tools found. Try a different search or category.')}</p>}
  </section>;
}
