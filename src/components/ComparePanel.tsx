import { useEffect, useRef, useState } from 'react';
import { getDocument, type PDFDocumentProxy, type PDFPageProxy } from 'pdfjs-dist';
import type { SessionFile } from '../lib/file-session';
import { tr } from '../lib/i18n';

async function render(page: PDFPageProxy, scale: number) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
  page.cleanup();
  return canvas;
}

// Both sheets share a scale and top-left origin. Mark deletions as well as additions.
function markChanges(original: HTMLCanvasElement, revision: HTMLCanvasElement) {
  const w = Math.max(original.width, revision.width), h = Math.max(original.height, revision.height);
  const ctx = revision.getContext('2d')!;
  const a = original.getContext('2d')!.getImageData(0, 0, w, h).data;
  const b = ctx.getImageData(0, 0, w, h);
  // A single changed digit can be hard to spot when both pages fit on a phone.
  const block = 36;
  const columns = Math.ceil(w / block);
  const marks = new Uint8Array(columns * Math.ceil(h / block));
  for (let i = 0; i < a.length; i += 4) {
    if (Math.max(Math.abs(a[i] - b.data[i]), Math.abs(a[i+1] - b.data[i+1]),
      Math.abs(a[i+2] - b.data[i+2]), Math.abs(a[i+3] - b.data[i+3])) < 30) continue;
    const pixel = i / 4;
    marks[Math.floor(pixel / (w * block)) * columns + Math.floor((pixel % w) / block)] = 1;
    b.data[i] = 224;
    b.data[i+1] = 32;
    b.data[i+2] = 68;
    b.data[i+3] = 255;
  }
  revision.width = w;
  revision.height = h;
  ctx.putImageData(b, 0, 0);
  ctx.fillStyle = 'rgba(255, 40, 70, 0.20)';
  marks.forEach((marked, i) => {
    if (marked) ctx.fillRect((i % columns) * block, Math.floor(i / columns) * block, block, block);
  });
  return marks.includes(1);
}

export function ComparePanel({ files }: { files: SessionFile[] }) {
  const [docs, setDocs] = useState<PDFDocumentProxy[]>([]);
  const [number, setNumber] = useState(1);
  const [highlight, setHighlight] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [message, setMessage] = useState('');
  const [ready, setReady] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const total = Math.max(1, ...docs.map(doc => doc.numPages));
  useEffect(() => {
    let active = true;
    const tasks = files.map(file => getDocument({ data: file.bytes.slice(0), isEvalSupported: false }));
    Promise.all(tasks.map(task => task.promise)).then(result => {
      if (active) setDocs(result);
    }).catch(() => {
      if (active) setMessage(tr('Periksa apakah kedua PDF bisa dibuka tanpa kata sandi.', 'Check that both PDFs open without a password.'));
    });
    return () => { active = false; tasks.forEach(task => void task.destroy()); };
  }, [files]);

  useEffect(() => {
    if (!docs.length) return;
    let active = true;
    setReady(false);
    setMessage(tr('Memuat halaman…', 'Loading pages…'));
    async function draw() {
      const pages = await Promise.all(docs.map(doc => number <= doc.numPages ? doc.getPage(number) : null));
      if (!active) return;
      const sizes = pages.map(page => page?.getViewport({ scale: 1 }));
      const width = Math.max(...sizes.map(s => s?.width ?? 0));
      const height = Math.max(...sizes.map(s => s?.height ?? 0));
      const scale = Math.min(1500 / width, 3000 / height, Math.sqrt(3200000 / (width * height)));
      const images = await Promise.all(pages.map(page => page && render(page, scale)));
      if (!active || !holder.current) return;
      const [a, b] = images;
      let result = '';
      if (a && b && highlight) {
        result = markChanges(a, b)
          ? tr('Perubahan ditandai merah di sisi kanan.', 'Changes appear in red on the right.')
          : tr('Tidak terlihat perbedaan di halaman ini.', 'No visible differences on this page.');
      }
      const slots = holder.current.querySelectorAll('.compare-sheet');
      images.forEach((canvas, i) => {
        if (canvas) {
          canvas.style.width = (canvas.width / Math.ceil(width * scale) * 100) + '%';
          canvas.setAttribute('aria-label', files[i].name + ' · ' + number);
        }
        slots[i].replaceChildren(canvas ?? tr('Halaman tidak ada', 'Missing page'));
      });
      setReady(true);
      setMessage(result);
    }
    void draw().catch(() => { if (active) setMessage(tr('Halaman ini gagal ditampilkan.', 'Could not display this page.')); });
    return () => { active = false; };
  }, [docs, number, highlight, files]);

  return <section className="pdf-compare">
    <div className="compare-bar">
      <button className="ghost-btn" disabled={number <= 1} onClick={() => setNumber(number - 1)} aria-label={tr('Sebelumnya', 'Previous')}>←</button>
      <span>{number} / {total}</span>
      <button className="ghost-btn" disabled={number >= total} onClick={() => setNumber(number + 1)} aria-label={tr('Berikutnya', 'Next')}>→</button>
      <label><input type="checkbox" checked={highlight} onChange={e => setHighlight(e.target.checked)} /> {tr('Sorot perubahan', 'Highlight changes')}</label>
      <select className="tool-form-input" aria-label={tr('Perbesaran', 'Zoom')} value={zoom} onChange={e => setZoom(Number(e.target.value))}>
        {[1, 1.5, 2, 3].map(value => <option key={value} value={value}>{value * 100}%</option>)}
      </select>
    </div>
    <div role="status" className="split-hint">{message}</div>
    <div className="compare-scroll">
      <div ref={holder} className="compare-pair" style={{ width: zoom * 100 + '%' }}>
        {files.map((file, i) => <figure key={file.id}>
          <figcaption>{i ? tr('Revisi', 'Revision') : tr('Asli', 'Original')} · {file.name} {docs[i] && '(' + docs[i].numPages + ')'}</figcaption>
          <div className="compare-sheet" style={{ visibility: ready ? 'visible' : 'hidden' }} />
        </figure>)}
      </div>
    </div>
  </section>;
}
