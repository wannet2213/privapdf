// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { afterEach, expect, it, vi } from 'vitest';
import { PDFDict, PDFDocument, PDFName } from 'pdf-lib';
import { readBookmarks, saveBookmarks } from '../../src/engines/bookmarks';
import { annotatePdf } from '../../src/engines/annotations';
import { writePdf } from '../../src/engines/write-pdf';
import { extractText } from '../../src/lib/pdf-client';

// Use PDF.js to read the PDF produced by pdf-lib, including the embedded fonts.
vi.mock('pdfjs-dist', () => import('pdfjs-dist/legacy/build/pdf.mjs'));
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', async () => {
  const { GlobalWorkerOptions } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  return { default: GlobalWorkerOptions.workerSrc };
});

afterEach(() => vi.unstubAllGlobals());
function localFonts() {
  vi.stubGlobal('fetch', async (url: string) => {
    expect(url).toMatch(/^\/fonts\//);
    return new Response(new Uint8Array(await readFile('public' + url)));
  });
}

it('round-trips PDF through Markdown without printing escaped HTML or interpreting literal markup', async () => {
  localFonts();
  const source = 'A & B <tag> 5 > 3 &amp; file_name [ref]';
  const { bytes } = await writePdf(source, false, 'A4', 12);
  const md = (await extractText(bytes, undefined, 'md')).text;
  expect(md).not.toContain('<tag>');
  const result = await writePdf(md, true, 'A4', 12);
  expect((await extractText(result.bytes)).text).toEqual(source);
});

it('keeps entities literal inside Markdown code spans and fenced blocks', async () => {
  localFonts();
  const result = await writePdf('`&amp;`\n\n```\n&lt;tag&gt;\n```', true, 'A4', 12);
  expect((await extractText(result.bytes)).text).toBe('&amp;\n&lt;tag&gt;');
});

it('does not start a blank page for a final line break at the page boundary', async () => {
  localFonts();
  const result = await writePdf('Kalimat.\r\n'.repeat(42), false, 'A4', 12);
  const { text, pages } = await extractText(result.bytes);
  expect(text.split('\n')).toHaveLength(42);
  expect(pages).toBe(1);
});

it('removes discarded outline objects after repeated saves and preserves annotated body text', async () => {
  localFonts();
  const { bytes } = await writePdf('# Laporan\n\nTeks asli.', true, 'A5', 14);
  const annotated = await annotatePdf(bytes, [{ kind: 'Text', page: 0, x: .2, y: .3, w: .04, h: .04, text: 'Cek' }]);
  const { doc } = await readBookmarks(annotated);
  await saveBookmarks(doc, [{ title: 'Revisi 1', depth: 0, page: 1 }]);
  const next = await saveBookmarks(doc, [{ title: 'Revisi 2', depth: 0, page: 1 }]);
  const reopened = await readBookmarks(next);
  expect(reopened.rows.map(r => r.title)).toEqual(['Revisi 2']);
  const removed = await saveBookmarks(reopened.doc, []);
  const clean = await PDFDocument.load(removed);
  expect(clean.catalog.has(PDFName.of('Outlines'))).toBe(false);
  expect(clean.getPage(0).node.Annots()?.size()).toBe(1);
  expect((await extractText(removed)).text).toBe('Laporan\nTeks asli.');
  const titles = clean.context.enumerateIndirectObjects().filter(([, obj]) =>
    obj instanceof PDFDict && obj.has(PDFName.of('Parent')) && obj.has(PDFName.of('Title')));
  expect(titles).toHaveLength(0);
});
