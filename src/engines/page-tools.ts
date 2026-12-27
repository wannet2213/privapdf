import {
  PDFDocument, PDFName, PDFNumber, PDFPage, PDFPageTree, StandardFonts, clip, degrees, endPath,
  popGraphicsState, pushGraphicsState, rectangle, rgb,
} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import type { PageOperation } from '../engine/types';
import { locale, tr } from '../lib/i18n';
import { loadFontBytes, rewriteReachable } from './pdf-native';

export const papers = {
  A4: [210, 297], 'F4 / Folio': [210, 330], 'F4 (215)': [215, 330],
  Letter: [215.9, 279.4], Legal: [215.9, 355.6], A3: [297, 420], A5: [148, 210],
} as const;
const pt = 72 / 25.4;
type Options = Record<string, unknown>;

export function geometry(page: PDFPage) {
  const box = page.getCropBox();
  const rotation = ((page.getRotation().angle % 360) + 360) % 360;
  const swap = rotation % 180 !== 0;
  const width = swap ? box.height : box.width;
  const height = swap ? box.width : box.height;
  const unit = page.node.lookupMaybe(PDFName.of('UserUnit'), PDFNumber)?.asNumber() || 1;
  // Convert coordinates on the displayed page (bottom left origin) to PDF coordinates.
  function point(x: number, y: number) {
    switch (rotation) {
      case 90: return [box.x + height - y, box.y + x];
      case 180: return [box.x + width - x, box.y + height - y];
      case 270: return [box.x + y, box.y + width - x];
      default: return [box.x + x, box.y + y];
    }
  }
  return { box, width, height, rotation, swap, point, unit };
}

function resize(doc: PDFDocument, options: Options) {
  const paper = String(options.paper ?? 'A4');
  if (!Object.hasOwn(papers, paper)) throw new Error(tr('Pilih ukuran kertas.', 'Choose a paper size.'));
  const [short, long] = papers[paper as keyof typeof papers];
  for (const page of doc.getPages()) {
    const { box, width, height, swap } = geometry(page);
    const landscape = options.orientation === 'landscape' || (options.orientation !== 'portrait' && width > height);
    const w = (landscape !== swap ? long : short) * pt;
    const h = (landscape !== swap ? short : long) * pt;
    const scale = Math.min(w / box.width, h / box.height);
    page.scaleContent(scale, scale);
    page.scaleAnnotations(scale, scale);
    // Keep cropped material outside the printable area, even in the new white margins.
    const x = box.x * scale, y = box.y * scale;
    const cw = box.width * scale, ch = box.height * scale;
    const ctx = doc.context;
    page.node.wrapContentStreams(
      ctx.register(ctx.contentStream([pushGraphicsState(), rectangle(x, y, cw, ch), clip(), endPath()])),
      ctx.register(ctx.contentStream([popGraphicsState()])),
    );
    page.node.delete(PDFName.of('UserUnit'));
    const left = x - (w - cw) / 2, bottom = y - (h - ch) / 2;
    page.setMediaBox(left, bottom, w, h);
    page.setCropBox(left, bottom, w, h);
    for (const name of ['TrimBox', 'ArtBox', 'BleedBox']) page.node.delete(PDFName.of(name));
  }
}

async function splitSheets(doc: PDFDocument, layout: unknown) {
  const out = await PDFDocument.create();
  // Copy resources once. All tiles of a page share its original content streams.
  const pages = await out.copyPages(doc, doc.getPageIndices());
  for (const page of pages) {
    const { width, height, point } = geometry(page);
    const cols = layout === 'rows' || (layout === 'auto' && height > width) ? 1 : 2;
    const rows = layout === 'grid' || cols === 1 ? 2 : 1;
    const w = width / cols, h = height / rows;
    for (let row = rows - 1; row >= 0; row--) {
      for (let col = 0; col < cols; col++) {
        const last = row === 0 && col === cols - 1;
        const node = last ? page.node : page.node.clone();
        const tile = last ? page : PDFPage.of(node, out.context.register(node), out);
        const [x, y] = point(col * w, row * h);
        const [x2, y2] = point((col + 1) * w, (row + 1) * h);
        const rect = [Math.min(x, x2), Math.min(y, y2), Math.abs(x2 - x), Math.abs(y2 - y)] as const;
        tile.setMediaBox(...rect);
        tile.setCropBox(...rect);
        for (const name of ['TrimBox', 'ArtBox', 'BleedBox']) node.delete(PDFName.of(name));
        out.addPage(tile);
      }
    }
  }
  return out;
}

async function insert(doc: PDFDocument, options: Options, extra?: ArrayBuffer) {
  const index = Number(options.position) - 1;
  if (!Number.isInteger(index) || index < 0 || index > doc.getPageCount()) {
    throw new Error(tr('Periksa nomor halaman sisipan.', 'Check the insertion page number.'));
  }
  if (options.kind === 'pdf') {
    if (!extra) throw new Error(tr('Pilih PDF sisipan.', 'Choose a PDF to insert.'));
    const other = await PDFDocument.load(extra);
    const pages = await doc.copyPages(other, other.getPageIndices());
    pages.forEach((page, i) => doc.insertPage(index + i, page));
    return;
  }
  const count = Number(options.count ?? 1);
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new Error(tr('Masukkan 1 sampai 100 halaman.', 'Enter 1 to 100 pages.'));
  }
  const { width, height, unit } = geometry(doc.getPage(Math.min(index, doc.getPageCount() - 1)));
  const w = width * unit, h = height * unit;
  for (let i = 0; i < count; i++) {
    const page = doc.insertPage(index + i, [w, h]);
    if (options.kind === 'lined') {
      const inset = Math.min(w / 10, 15 * pt);
      const step = Math.max(8 * pt, h / 500);
      for (let y = h - 2 * step; y >= step; y -= step) {
        page.drawLine({ start: { x: inset, y }, end: { x: w - inset, y }, thickness: 0.5, color: rgb(.68, .76, .84) });
      }
    }
  }
}

async function headerFooter(doc: PDFDocument, options: Options) {
  const lines = [options.header, options.footer].map(value => String(value ?? '').trim());
  if (!lines.some(Boolean)) throw new Error(tr('Isi teks atas atau bawah.', 'Enter a header or footer.'));
  const size = Number(options.size ?? 11);
  if (!(size >= 6 && size <= 48)) throw new Error(tr('Pakai ukuran 6–48 pt.', 'Use a size of 6–48 pt.'));
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(await loadFontBytes('dm-sans') ?? StandardFonts.Helvetica, { subset: true });
  const today = new Date().toLocaleDateString(locale);
  const pages = doc.getPages();
  pages.forEach((page, i) => {
    const { width, height, point, rotation, unit } = geometry(page);
    lines.forEach((line, side) => {
      if (!line) return;
      const text = line.replaceAll('{page}', String(i + 1)).replaceAll('{pages}', String(pages.length)).replaceAll('{date}', today);
      const inset = Math.min(24 / unit, width / 10);
      const fontSize = Math.min(size / unit, (width - 2 * inset) / font.widthOfTextAtSize(text, 1), height / 10);
      const length = font.widthOfTextAtSize(text, fontSize);
      const left = options.align === 'left' ? inset : options.align === 'right' ? width - inset - length : (width - length) / 2;
      const edge = Math.min(20 / unit, height / 10);
      const [x, y] = point(left, side ? edge : height - edge - fontSize);
      page.drawText(text, { x, y, size: fontSize, font, rotate: degrees(rotation), color: rgb(.12, .16, .23) });
    });
  });
}

export async function processPages(operation: PageOperation, inputs: ArrayBuffer[], options: Options = {}) {
  if (operation === 'repair') {
    try {
      // qpdf must see the original, including a broken or missing cross-reference table.
      const result = await rewriteReachable(new Uint8Array(inputs[0]), 'disable');
      const verified = await PDFDocument.load(result, { updateMetadata: false, throwOnInvalidObject: true });
      if (!verified.getPageCount()) throw new Error();
      // A recovered trailer may lack /Size. Write a fresh table from the parsed objects.
      return (await verified.save({ useObjectStreams: false, updateFieldAppearances: false })).buffer as ArrayBuffer;
    } catch {
      throw new Error(tr('Halaman tidak bisa dipulihkan. Periksa apakah PDF terkunci atau data halamannya hilang.', 'Could not recover pages. The PDF may be locked or missing page data.'));
    }
  }
  let doc = await PDFDocument.load(inputs[0], { updateMetadata: false });
  switch (operation) {
    case 'resize': resize(doc, options); break;
    case 'split-page': doc = await splitSheets(doc, options.layout ?? 'auto'); break;
    case 'insert-pages': await insert(doc, options, inputs[1]); break;
    case 'header-footer': await headerFooter(doc, options); break;
    case 'reverse': {
      // Reverse each branch in place so page refs and inherited resources stay intact.
      const reverse = (tree: PDFPageTree) => {
        const kids = tree.Kids();
        kids.asArray().reverse().forEach((ref, i) => kids.set(i, ref));
      };
      const root = doc.catalog.Pages();
      root.traverse(node => { if (node instanceof PDFPageTree) reverse(node); });
      reverse(root);
      break;
    }
  }
  return (await doc.save()).buffer as ArrayBuffer;
}
