import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber, PDFRef, PDFString } from 'pdf-lib';
import { tr } from '../lib/i18n';
import { rewriteReachable } from './pdf-native';

export type Bookmark = { title: string; page: number; depth: number; original?: number; initial?: number };
const key = PDFName.of;
const invalid = tr('Struktur penanda buku tidak bisa dibaca.', 'Could not read the bookmark structure.');

export async function readBookmarks(input: ArrayBuffer) {
  const doc = await PDFDocument.load(input, { updateMetadata: false });
  return { doc, rows: outline(doc).rows };
}

function outline(doc: PDFDocument) {
  const originals: PDFDict[] = [];
  const pages = doc.getPages();
  const indices = new Map(pages.map((p, i) => [p.ref, i + 1]));
  const rows: Bookmark[] = [];
  const seen = new Set<PDFDict>();
  const root = doc.catalog.lookupMaybe(key('Outlines'), PDFDict);
  function walk(first: PDFDict | undefined, depth: number) {
    if (depth > 100) throw new Error(invalid);
    let node = first;
    while (node) {
      if (seen.has(node)) throw new Error(invalid);
      seen.add(node);
      const title = node.lookup(key('Title'));
      const action = node.lookupMaybe(key('A'), PDFDict);
      const dest = node.lookup(key('Dest')) ?? (action?.lookup(key('S')) === key('GoTo') ? action.lookup(key('D')) : undefined);
      const target = dest instanceof PDFArray ? dest.get(0) : undefined;
      const page = target instanceof PDFRef ? indices.get(target) ?? 0 : target instanceof PDFNumber ? target.asNumber() + 1 : 0;
      rows.push({ original: originals.length, depth, page, initial: page,
        title: title instanceof PDFString || title instanceof PDFHexString ? title.decodeText() : '' });
      originals.push(node);
      walk(node.lookupMaybe(key('First'), PDFDict), depth + 1);
      node = node.lookupMaybe(key('Next'), PDFDict);
    }
  }
  walk(root?.lookupMaybe(key('First'), PDFDict), 0);
  return { originals, rows };
}

export async function saveBookmarks(doc: PDFDocument, rows: Bookmark[]) {
  const { context, catalog } = doc;
  const { originals, rows: previous } = outline(doc);
  if (!rows.length) {
    catalog.delete(key('Outlines'));
    if (catalog.lookup(key('PageMode')) === key('UseOutlines')) catalog.delete(key('PageMode'));
  } else {
    const root = context.obj({ Type: 'Outlines' });
    const rootRef = context.register(root);
    const stack = [{ node: root, ref: rootRef, count: 0 }];
    catalog.set(key('Outlines'), rootRef);
    catalog.set(key('PageMode'), key('UseOutlines'));
    for (const row of rows) {
      if (!row.title.trim() || row.depth >= stack.length || row.depth < 0 || !Number.isInteger(row.depth)) {
        throw new Error(tr('Periksa judul dan tingkat penanda.', 'Check bookmark titles and levels.'));
      }
      stack.length = row.depth + 1;
      const parent = stack[row.depth];
      const original = row.original === undefined ? undefined : originals[row.original];
      const node = original?.clone(context) ?? context.obj({});
      for (const field of ['Prev', 'Next', 'First', 'Last', 'Count']) node.delete(key(field));
      node.set(key('Title'), PDFHexString.fromText(row.title.trim()));
      node.set(key('Parent'), parent.ref);
      // Unchanged targets retain named destinations, zoom, positions and external actions.
      if (row.original === undefined || !original || row.page !== previous[row.original].page) {
        if (!Number.isInteger(row.page) || row.page < 1 || row.page > doc.getPageCount()) {
          throw new Error(tr('Periksa nomor halaman tujuan.', 'Check the destination page number.'));
        }
        node.delete(key('A'));
        node.set(key('Dest'), context.obj([doc.getPage(row.page - 1).ref, 'Fit']));
      }
      const ref = context.register(node);
      const last = parent.node.get(key('Last'));
      if (last) {
        context.lookup(last, PDFDict).set(key('Next'), ref);
        node.set(key('Prev'), last);
      } else parent.node.set(key('First'), ref);
      parent.node.set(key('Last'), ref);
      for (const ancestor of stack) ancestor.node.set(key('Count'), PDFNumber.of(++ancestor.count));
      stack.push({ node, ref, count: 0 });
    }
  }
  // pdf-lib keeps orphaned objects, including deleted or renamed bookmark titles.
  return rewriteReachable(await doc.save({ updateFieldAppearances: false }));
}
