import { readLines, formatText, type TextFormat } from './text-export';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { PDFDocument, type PDFRef } from 'pdf-lib';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { tr } from './i18n';

GlobalWorkerOptions.workerSrc = workerUrl;

const MAX_RENDER_PAGES = 200;
const MAX_RENDER_BYTES = 100 * 1024 * 1024;

export interface PdfToImageOptions {
  format?: 'png' | 'jpeg';
  scale?: number;
  quality?: number;
  pages?: number[];
  /** Gambar di atas halaman sebelum di-encode; koordinat dalam poin halaman (kiri-atas = 0,0). */
  draw?: (ctx: CanvasRenderingContext2D, pageIndex: number) => void;
}

export interface ExtractTextResult {
  text: string;
  pages: number;
}

export const PAGE_ORDER_MISMATCH = tr('Urutan halaman di pratinjau berbeda dari urutan di dalam PDF. Agar tidak salah halaman, proses dihentikan. Pilih Cetak → Simpan sebagai PDF, lalu coba lagi dengan file baru.', 'The preview and the PDF list pages in a different order. PrivaPDF stopped to avoid editing the wrong page. Choose Print → Save as PDF, then try again with the new file.');

/**
 * Preview (pdf.js) dan mesin (pdf-lib) membaca page tree dengan aturan berbeda: pdf.js memakai /Count
 * dan menganggap node tanpa /Kids sebagai halaman, pdf-lib hanya mengenal /Type /Page. Pada page tree
 * cacat, halaman ke-i di preview bisa bukan halaman ke-i yang diproses — Sensor lalu menempel kotak di
 * halaman lain dan halaman yang ditandai lolos sebagai teks. Bandingkan ref tiap halaman, bukan jumlahnya:
 * jumlah bisa sama dengan urutan berbeda.
 */
export async function assertSamePageOrder(bytes: ArrayBuffer): Promise<void> {
  let refs: PDFRef[];
  let doc: Awaited<ReturnType<typeof getDocument>['promise']>;
  try {
    refs = (await PDFDocument.load(bytes, { updateMetadata: false })).getPages().map((p) => p.ref);
    doc = await getDocument({ data: bytes.slice(0), isEvalSupported: false }).promise;
  } catch {
    return; // Terkunci/rusak: panel dan mesin melaporkan galatnya sendiri, tanpa ada halaman yang bisa dipilih.
  }
  try {
    let same = doc.numPages === refs.length;
    for (let i = 0; same && i < refs.length; i++) {
      const ref = (await doc.getPage(i + 1).catch(() => undefined))?.ref;
      same = ref?.num === refs[i].objectNumber && ref.gen === refs[i].generationNumber;
    }
    if (!same) throw new Error(PAGE_ORDER_MISMATCH);
  } finally {
    void doc.destroy();
  }
}

export async function loadPdfDoc(bytes: ArrayBuffer) {
  if (bytes.byteLength > MAX_RENDER_BYTES) throw new Error(tr('File ini terlalu besar untuk ditampilkan di browser.', 'This file is too large for your browser to display.'));
  const doc = await getDocument({ data: bytes.slice(0) }).promise;
  if (doc.numPages > MAX_RENDER_PAGES) throw new Error(tr(`PDF ini berisi ${doc.numPages} halaman. Batasnya ${MAX_RENDER_PAGES} halaman.`, `This PDF has ${doc.numPages} pages. The limit is ${MAX_RENDER_PAGES}.`));
  return doc;
}

/**
 * Render halaman PDF menjadi gambar. Mengembalikan array Blob (image/png atau image/jpeg).
 */
export async function pdfToImages(
  bytes: ArrayBuffer,
  opts: PdfToImageOptions = {},
  onProgress?: (current: number, total: number) => void,
): Promise<Blob[]> {
  const format = opts.format ?? 'png';
  const scale = opts.scale ?? 2;
  const quality = opts.quality ?? 0.92;
  const pageFilter = opts.pages;

  const doc = await loadPdfDoc(bytes);
  const total = pageFilter ? pageFilter.length : doc.numPages;
  const results: Blob[] = [];

  for (let i = 0; i < total; i++) {
    const pageNum = pageFilter ? pageFilter[i] + 1 : i + 1;
    if (pageNum < 1 || pageNum > doc.numPages) continue;
    const page = await doc.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error(tr('Browser ini tidak mendukung pengolahan gambar 2D.', 'Your browser doesn\'t support the 2D canvas needed to process images.'));
    // intent 'print' tidak memakai requestAnimationFrame, yang berhenti di tab latar belakang.
    // Konsekuensinya tampilan mengikuti versi cetak: anotasi tanpa flag Print tidak ikut,
    // anotasi khusus cetak (NoView+Print) ikut. Pratinjau Sensor PDF memakai intent yang sama.
    await page.render({ canvasContext: ctx, viewport, intent: 'print' }).promise;
    if (opts.draw) { ctx.setTransform(scale, 0, 0, scale, 0, 0); opts.draw(ctx, pageNum - 1); }
    // toBlob memberi null bila canvas melebihi batas browser (mis. halaman besar pada 3x).
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, `image/${format}`, quality));
    canvas.width = 0; canvas.height = 0;
    page.cleanup();
    if (!blob) throw new Error(tr(`Halaman ${pageNum} terlalu besar untuk resolusi ini. Pilih resolusi yang lebih rendah.`, `Page ${pageNum} is too large at this resolution. Choose a lower resolution.`));
    results.push(blob);
    onProgress?.(i + 1, total);
  }

  await doc.destroy();
  if (!results.length) throw new Error(tr('Tidak ada halaman yang bisa diubah menjadi gambar.', 'No pages could be converted to images.'));
  return results;
}

/**
 * Ekstrak teks dari PDF. Mengembalikan teks gabungan semua halaman.
 */
export async function extractText(
  bytes: ArrayBuffer,
  onProgress?: (current: number, total: number) => void,
  format: TextFormat = 'txt',
): Promise<ExtractTextResult> {
  const task = getDocument({ data: bytes.slice(0), isEvalSupported: false });
  try {
    const doc = await task.promise;
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      pages.push(readLines(content.items.filter(item => 'str' in item)));
      page.cleanup();
      onProgress?.(n, doc.numPages);
    }
    const text = formatText(pages, format);
    if (!text) throw new Error(tr('Tidak ada teks yang bisa disalin. Coba OCR hasil scan.', 'No selectable text found. Try OCR for scans.'));
    return { text, pages: doc.numPages };
  } finally {
    await task.destroy();
  }
}
