import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { runJob } from '../engine/engine-client';
import type { SessionFile } from '../lib/file-session';
import { locale, tr } from '../lib/i18n';
import { uid } from '../lib/uid';
import { MAX_FILE_SIZE, MAX_SESSION_FILES, validateCount } from '../lib/validation';
import { createZip, type ZipEntry } from '../lib/zip';

type Props = {
  source: SessionFile;
  extract: boolean;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  setStatus: (message: string) => void;
  download: (blobs: Blob[], names: string[], mime: string) => void;
};

function sizeLabel(size: number) {
  if (size < 1024) return `${size} B`;
  const mb = size >= 1024 ** 2;
  return (size / (mb ? 1024 ** 2 : 1024)).toLocaleString(locale, { maximumFractionDigits: 1 }) + (mb ? ' MB' : ' KB');
}

export function AttachmentPanel({ source, extract, busy, setBusy, setStatus, download }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const active = useRef(false);
  const [pending, setPending] = useState<File[]>([]);
  const [entries, setEntries] = useState<ZipEntry[]>();
  const base = source.name.replace(/\.pdf$/i, '') + tr('-lampiran', '-attachments');

  useEffect(() => {
    active.current = true;
    let cancelled = false;
    async function read() {
      if (!extract || cancelled) return;
      setBusy(true);
      setStatus(tr('Mencari lampiran…', 'Looking for attachments…'));
      try {
        let names: string[] = [];
        const outputs = await runJob({ jobId: uid(), operation: 'extract-attachments', inputs: [source.bytes] },
          event => { if (event.outputNames) names = event.outputNames; });
        if (cancelled) return;
        setEntries(outputs.map((bytes, i) => ({ bytes, name: names[i] })));
        setStatus(outputs.length
          ? tr('Buka lampiran hanya jika kamu percaya pada sumbernya.', 'Only open attachments from sources you trust.')
          : tr('PDF ini tidak punya lampiran.', 'This PDF has no attachments.'));
      } catch (error) {
        if (!cancelled) setStatus(error instanceof Error ? error.message : tr('Lampiran di PDF ini tidak bisa dibaca.', 'We couldn\'t read the attachments in this PDF.'));
      } finally {
        if (!cancelled) setBusy(false);
      }
    }
    queueMicrotask(read);
    return () => { cancelled = true; active.current = false; };
  }, [extract, source, setBusy, setStatus]);

  function add(files: File[]) {
    if (!files.length) return;
    try {
      validateCount([source, ...pending, ...files]);
      if (files.some(file => file.size > MAX_FILE_SIZE)) {
        throw new Error(tr('Ukuran tiap lampiran maksimal 50 MB.', 'Each attachment can be up to 50 MB.'));
      }
      setPending([...pending, ...files]);
      setStatus(tr('Nama file yang sama akan diberi nomor.', 'PrivaPDF adds a number to duplicate filenames.'));
    } catch (error) {
      if (error instanceof Error) setStatus(error.message);
    }
  }

  async function save() {
    setBusy(true);
    try {
      if (entries) {
        setStatus(tr('Membuat file ZIP…', 'Creating ZIP file…'));
        const zip = await createZip(entries);
        if (active.current) download([zip], [base + '.zip'], 'application/zip');
      } else {
        setStatus(tr('Menambahkan lampiran ke PDF…', 'Adding attachments to the PDF…'));
        const buffers = await Promise.all(pending.map(file => file.arrayBuffer()));
        if (!active.current) return;
        const [output] = await runJob({
          jobId: uid(), operation: 'attach-files', inputs: [source.bytes, ...buffers],
          options: { names: pending.map(file => file.name) },
        }, () => {});
        if (active.current) download([new Blob([output])], [base + '.pdf'], 'application/pdf');
      }
      if (active.current) setStatus(tr('Unduhan dimulai.', 'Download started.'));
    } catch (error) {
      if (active.current) setStatus(error instanceof Error ? error.message : tr('File tidak bisa diproses.', 'We couldn\'t process the file.'));
    } finally {
      if (active.current) setBusy(false);
    }
  }

  if (extract && !entries) return null;
  if (extract && !entries?.length) return <div className="split-panel attachment-panel">
    <Link to="/tools/attach-files">{tr('Sematkan file ke PDF', 'Attach files to a PDF')}</Link>
  </div>;
  const items = entries ?? pending;
  const total = items.reduce((sum, item) => sum + ('size' in item ? item.size : item.bytes.byteLength), 0);
  return <section className="split-panel attachment-panel">
    <div className="attachment-heading">
      <h2>{tr('Lampiran', 'Attachments')} ({items.length})</h2>
      {!extract && <>
        <input ref={input} hidden type="file" multiple onChange={event => {
          add(Array.from(event.target.files ?? []));
          event.target.value = '';
        }} />
        <button className="ghost-btn" disabled={busy || pending.length >= MAX_SESSION_FILES - 1}
          onClick={() => input.current?.click()}>{tr('+ Tambah file', '+ Add files')}</button>
      </>}
    </div>
    {items.length > 0 && <ul>
      {items.map((item, i) => <li key={i}>
        <span><bdi>{item.name}</bdi><small>{sizeLabel('size' in item ? item.size : item.bytes.byteLength)}</small></span>
        {!('size' in item)
          ? <button className="ghost-btn" disabled={busy} aria-label={tr(`Unduh ${item.name}`, `Download ${item.name}`)}
              onClick={() => download([new Blob([item.bytes])], [item.name], 'application/octet-stream')}>{tr('Unduh', 'Download')}</button>
          : <button className="ghost-btn" disabled={busy} aria-label={tr(`Hapus ${item.name}`, `Remove ${item.name}`)}
              onClick={() => { setPending(pending.filter((_, index) => index !== i)); setStatus(tr('Lampiran sudah dihapus dari daftar.', 'Attachment removed from the list.')); }}>{tr('Hapus', 'Remove')}</button>}
      </li>)}
    </ul>}
    <p className="split-hint">{items.length ? tr(`Ukuran total ${sizeLabel(total)}`, `Total size ${sizeLabel(total)}`)
      : tr('Pilih hingga 9 file dalam format apa pun. Batasnya 50 MB per file dan 120 MB untuk semua file, termasuk PDF utama.', 'Choose up to 9 files in any format. Each file can be up to 50 MB, with a 120 MB total including the main PDF.')}</p>
    {items.length > 0 && <button className="primary" disabled={busy} onClick={save}>
      {extract ? tr('Unduh semua dalam ZIP', 'Download all as ZIP') : tr('Sematkan dan unduh PDF', 'Attach and download PDF')}
    </button>}
  </section>;
}
