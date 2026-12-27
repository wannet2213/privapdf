// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PDFDict, PDFDocument, PDFHexString, PDFName, degrees } from 'pdf-lib';
import { readFile } from 'node:fs/promises';
import { readBookmarks, saveBookmarks } from '../../src/engines/bookmarks';
import { annotatePdf, type MarkKind } from '../../src/engines/annotations';
import { writePdf } from '../../src/engines/write-pdf';
import { verifySignatures } from '../../src/engines/signatures';

async function fixture() {
  const doc = await PDFDocument.create();
  for (const rotation of [0, 90, 180, 270]) {
    const page = doc.addPage([420, 600]);
    page.setCropBox(10, 20, 400, 560);
    page.setRotation(degrees(rotation));
    page.drawText('Sample');
  }
  return (await doc.save()).buffer as ArrayBuffer;
}

describe('PDF outlines', () => {
  it('round-trips nested bookmarks, changed targets and removal', async () => {
    const { doc, rows } = await readBookmarks(await fixture());
    expect(rows).toEqual([]);
    const first = await saveBookmarks(doc, [
      { title: 'Chapter 1', page: 1, depth: 0 }, { title: 'A', page: 2, depth: 1 },
      { title: 'B', page: 2, depth: 1 }, { title: 'Chapter 2', page: 4, depth: 0 },
    ]);
    const loaded = await readBookmarks(first);
    expect(loaded.rows.map(r => r.depth)).toEqual([0, 1, 1, 0]);
    loaded.rows[1].title = 'Part A';
    loaded.rows[1].page = 3;
    loaded.rows.splice(2, 1);
    const second = await saveBookmarks(loaded.doc, loaded.rows);
    const edited = await readBookmarks(second);
    expect(edited.rows.map(r => [r.title, r.page])).toEqual([['Chapter 1',1],['Part A',3],['Chapter 2',4]]);
    expect((await readBookmarks(await saveBookmarks(edited.doc, []))).rows).toEqual([]);
  });
  it('rejects invalid destinations and missing parents', async () => {
    const { doc } = await readBookmarks(await fixture());
    await expect(saveBookmarks(doc, [{ page: 5, depth: 0, title: 'Title' }])).rejects.toThrow();
    await expect(saveBookmarks(doc, [{ page: 1, depth: 1, title: 'Child' }])).rejects.toThrow();
  });
  it('retains a named destination when rows cross the worker boundary and change order', async () => {
    const source = await PDFDocument.load(await fixture());
    const c = source.context;
    source.catalog.set(PDFName.of('Dests'), c.obj({ section: [source.getPage(2).ref, 'Fit'] }));
    const first = c.obj({ Title: PDFHexString.fromText('Section'), Dest: 'section' });
    source.catalog.set(PDFName.of('Outlines'), c.obj({ First: c.register(first) }));
    const bytes = (await source.save()).buffer as ArrayBuffer;
    const { rows } = await readBookmarks(bytes);
    rows[0].title = 'Bagian baru';
    rows.unshift({ title: 'Pembuka', depth: 0, page: 1 });
    const saved = await saveBookmarks(await PDFDocument.load(bytes), structuredClone(rows));
    const { doc } = await readBookmarks(saved);
    const root = doc.catalog.lookup(PDFName.of('Outlines'), PDFDict);
    const last = root.lookup(PDFName.of('Last'), PDFDict);
    expect(last.lookup(PDFName.of('Title'), PDFHexString).decodeText()).toBe('Bagian baru');
    expect(last.lookup(PDFName.of('Dest'))).toBe(PDFName.of('section'));
  });
  it('stops on a circular outline instead of repeatedly visiting the same entry', async () => {
    const doc = await PDFDocument.load(await fixture());
    const entry = doc.context.obj({ Title: PDFHexString.fromText('Loop') });
    const ref = doc.context.register(entry);
    entry.set(PDFName.of('Next'), ref);
    doc.catalog.set(PDFName.of('Outlines'), doc.context.obj({ First: ref }));
    await expect(readBookmarks((await doc.save()).buffer as ArrayBuffer)).rejects.toThrow(/penanda|bookmark/i);
  });
});

describe('PDF annotations', () => {
  it.each([0,1,2,3])('keeps native annotation geometry inside cropped page %i', async index => {
    const kinds: MarkKind[] = ['Highlight','Underline','StrikeOut','Square','Text'];
    const result = await annotatePdf(await fixture(), kinds.map(kind => ({
      kind, page: index, x: .1, y: .2, w: .3, h: .05, text: 'Periksa ini',
    })));
    const doc = await PDFDocument.load(result);
    const page = doc.getPage(index);
    const annotations = page.node.Annots()!;
    expect(annotations.size()).toEqual(5);
    expect(page.node.Contents()).toBeDefined();
    kinds.forEach((kind,i) => {
      const mark = annotations.lookup(i, PDFDict);
      expect(mark.lookup(PDFName.of('Subtype'))).toBe(PDFName.of(kind));
      const rect = mark.lookup(PDFName.of('Rect'))!.toString().slice(1,-1).trim().split(/\s+/).map(Number);
      expect(rect[0]).toBeGreaterThanOrEqual(10);
      expect(rect[1]).toBeGreaterThanOrEqual(20);
      expect(rect[2]).toBeLessThanOrEqual(410);
      expect(rect[3]).toBeLessThanOrEqual(580);
      if (kind === 'Text') expect(mark.lookup(PDFName.of('Contents'), PDFHexString).decodeText()).toBe('Periksa ini');
      else expect(mark.lookup(PDFName.of('AP'), PDFDict).has(PDFName.of('N'))).toBe(true);
    });
  });
});

describe('Text editor', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('wraps long words, paginates and keeps text selectable without fetching linked images', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      expect(url).toMatch(/^\/fonts\//);
      return new Response(new Uint8Array(await readFile('public' + url)));
    });
    const { bytes, missing } = await writePdf('# Laporan\n\n**Jumlah** *total*\n\n- kas\n- bank\n\n![test](https://example.org/a)\n\n' +
      'Kalimat pendek. '.repeat(650) + 'x'.repeat(260), true, 'F4 / Folio', 12);
    const doc = await PDFDocument.load(bytes);
    expect(missing).toBe('');
    expect(doc.getPageCount()).toBeGreaterThan(1);
    for (const page of doc.getPages()) {
      expect(page.getHeight() * 25.4 / 72).toBeCloseTo(330);
      expect(page.node.Resources()?.has(PDFName.of('Font'))).toBe(true);
    }
  });
});

it('distinguishes unsigned PDFs from unreadable or malformed signature fields', async () => {
  const input = await fixture();
  expect(await verifySignatures(input)).toEqual([]);
  const doc = await PDFDocument.load(input);
  const { context: c } = doc;
  const sig = c.obj({ Type: 'Sig', SubFilter: 'adbe.pkcs7.detached', ByteRange: [0,10,20,999999], Contents: PDFHexString.of('00') });
  doc.catalog.set(PDFName.of('AcroForm'), c.obj({ Fields: [c.obj({ FT: 'Sig', V: c.register(sig) })] }));
  expect(await verifySignatures((await doc.save()).buffer as ArrayBuffer)).toEqual([{ state: 'invalid' }]);
});
