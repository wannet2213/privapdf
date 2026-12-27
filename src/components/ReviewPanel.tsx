import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { getDocument, type PDFDocumentProxy, type RenderTask } from 'pdfjs-dist';
import { tr } from '../lib/i18n';
import { annotatePdf, type Mark, type MarkKind } from '../engines/annotations';

const modes: [MarkKind, string][] = [
  ['Highlight', tr('Sorot', 'Highlight')], ['Underline', tr('Garis bawah', 'Underline')],
  ['StrikeOut', tr('Coret', 'Strikeout')], ['Square', tr('Kotak', 'Box')], ['Text', tr('Catatan', 'Note')],
];
const failure = tr('Halaman tidak bisa ditampilkan.', 'This page could not be displayed.');

export function ReviewPanel({ bytes, download }: { bytes: ArrayBuffer; download: (data: ArrayBuffer) => void }) {
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [kind, setKind] = useState<MarkKind>('Highlight');
  const [marks, setMarks] = useState<Mark[]>([]);
  const [draft, setDraft] = useState<Mark>();
  const [note, setNote] = useState('');
  const anchor = useRef<{ x: number; y: number } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    const task = getDocument({ data: bytes.slice(0), isEvalSupported: false });
    task.promise.then(result => { if (active) setDoc(result); }).catch(() => { if (active) setError(failure); });
    return () => { active = false; void task.destroy(); };
  }, [bytes]);
  useEffect(() => {
    if (!doc) return;
    let active = true, task: RenderTask | undefined;
    setReady(false);
    setError('');
    setDraft(undefined);
    anchor.current = null;
    void doc.getPage(page+1).then(async pdfPage => {
      if (!active || !canvas.current) return;
      const base = pdfPage.getViewport({ scale: 1 });
      const viewport = pdfPage.getViewport({ scale: Math.min(1800/base.width, 2400/base.height) });
      const el = canvas.current;
      el.width = Math.ceil(viewport.width);
      el.height = Math.ceil(viewport.height);
      task = pdfPage.render({ canvasContext: el.getContext('2d')!, viewport });
      await task.promise;
      pdfPage.cleanup();
      if (active) setReady(true);
    }).catch(() => { if (active) setError(failure); });
    return () => { active = false; task?.cancel(); };
  }, [doc, page]);

  function position(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const limit = (v: number) => Math.max(0, Math.min(1, v));
    return { x: limit((event.clientX - rect.left) / rect.width), y: limit((event.clientY - rect.top) / rect.height) };
  }
  function box(event: PointerEvent<HTMLDivElement>) {
    const { x, y } = position(event);
    const start = anchor.current!;
    return { page, kind, x: Math.min(x,start.x), y: Math.min(y,start.y), w: Math.abs(x-start.x), h: Math.abs(y-start.y) };
  }
  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || busy) return;
    const start = position(event);
    if (kind === 'Text') {
      if (!note.trim()) { setError(tr('Isi catatan dahulu.', 'Enter a note first.')); return; }
      setError('');
      setMarks([...marks, { page, kind, x: Math.min(start.x,.96), y: Math.min(start.y,.96), w: .04, h: .04, text: note.trim() }]);
      setNote('');
    } else {
      event.currentTarget.setPointerCapture(event.pointerId);
      anchor.current = start;
    }
  }
  function finish(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !anchor.current) return;
    const mark = box(event);
    if (mark.w > .003) {
      mark.h = Math.min(1-mark.y, Math.max(.005,mark.h));
      if (mark.h) setMarks([...marks, mark]);
    }
    anchor.current = null;
    setDraft(undefined);
  }
  return <div className="review-editor">
    <div className="pdf-actions" role="group" aria-label={tr('Jenis anotasi','Annotation type')}>
      {modes.map(([value, label]) => <button key={value} className="ghost-btn" aria-pressed={value === kind}
        onClick={() => { setKind(value); setError(''); }}>{label}</button>)}
    </div>
    {kind === 'Text' && <input className="tool-form-input" aria-label={tr('Catatan','Note')} value={note}
      placeholder={tr('Tulis catatan lalu ketuk halaman.', 'Type a note, then tap the page.')} onChange={e => setNote(e.target.value)} />}
    <p className="split-hint">{kind === 'Text' ? tr('Ketuk lokasi catatan.', 'Tap to place your note.') : tr('Seret dari satu sudut ke sudut lainnya untuk menandai area.', 'Drag between two corners to mark the area.')}</p>
    <div className="pdf-actions review-nav">
      <button className="ghost-btn" disabled={!page} onClick={() => setPage(page-1)} aria-label={tr('Sebelumnya','Previous')}>←</button>
      <span>{page+1} / {doc?.numPages ?? '…'}</span>
      <button className="ghost-btn" disabled={!doc || page+1 >= doc.numPages} onClick={() => setPage(page+1)} aria-label={tr('Berikutnya','Next')}>→</button>
      <button className="ghost-btn" disabled={!marks.length} onClick={() => { setPage(marks.at(-1)!.page); setMarks(marks.slice(0,-1)); }}>{tr('Urungkan','Undo')}</button>
    </div>
    {error && <p role="alert">{error}</p>}
    <div className="review-sheet">
      <canvas ref={canvas} />
      {ready && <div className="review-layer" onPointerDown={begin} onPointerUp={finish}
        onPointerMove={e => { if (e.isPrimary && anchor.current) setDraft(box(e)); }}
        onPointerCancel={() => { setDraft(undefined); anchor.current = null; }}>
        {(draft ? [...marks, draft] : marks).map((m, i) => m.page === page &&
          <span key={i} className={'review-' + m.kind} title={m.text}
            style={{ left: m.x*100+'%', top: m.y*100+'%', width: m.w*100+'%', height: m.h*100+'%' }}>{m.text && '✎'}</span>)}
      </div>}
    </div>
    {marks.map((m, i) => m.page === page && m.text && <p key={i} className="review-note">✎ {m.text}</p>)}
    <button className="primary" disabled={!marks.length || busy} onClick={async () => {
      setBusy(true);
      try { download(await annotatePdf(bytes, marks)); }
      catch { setError(tr('Anotasi gagal disimpan.', 'Could not save annotations.')); }
      finally { setBusy(false); }
    }}>{tr('Simpan anotasi', 'Save annotations')} ({marks.length})</button>
  </div>;
}
