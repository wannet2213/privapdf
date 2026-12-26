import { describe, expect, it } from 'vitest';
import { PDFDocument, PDFName, PDFString } from 'pdf-lib';
import { attachFiles, extractAttachments } from '../../src/engines/attachments';
import { sanitizePdf } from '../../src/engines/pdf-native';
import { isJobRequest } from '../../src/engine/protocol';

async function makePdf() {
  const doc = await PDFDocument.create();
  doc.addPage([200, 300]).drawText('Original');
  return doc;
}

const save = async (doc: PDFDocument) => (await doc.save()).buffer as ArrayBuffer;
const file = (name: string, ...data: number[]) => ({ name, bytes: new Uint8Array(data).buffer });

describe('PDF attachments', () => {
  it('round-trips binary and empty files, preserves the page and supports Unicode', async () => {
    const input = await save(await makePdf());
    const files = [file('日本 (1).bin', 0, 128, 255, 0, 1), file('empty.txt'),
      { name: 'block.dat', bytes: new Uint8Array(65536).fill(23).buffer }];
    const pdf = await attachFiles(input, files);
    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBe(1);
    expect(doc.getPage(0).getSize()).toEqual({ width: 200, height: 300 });
    const extracted = await extractAttachments(pdf);
    expect(extracted).toHaveLength(files.length);
    for (const original of files) {
      const found = extracted.find(f => f.name === original.name);
      expect(new Uint8Array(found!.bytes)).toEqual(new Uint8Array(original.bytes));
    }
    expect(await extractAttachments(await sanitizePdf(pdf))).toEqual([]);
  });

  it('preserves existing attachments and disambiguates duplicate filenames', async () => {
    const doc = await makePdf();
    await doc.attach(new Uint8Array([1]), 'Report.csv');
    const pdf = await attachFiles(await save(doc), [file('report.csv', 2), file('Report.csv', 3)]);
    const entries = await extractAttachments(pdf);
    expect(Object.fromEntries(entries.map(f => [f.name, new Uint8Array(f.bytes)[0]])))
      .toEqual({ 'Report.csv': 1, 'report-2.csv': 2, 'Report-3.csv': 3 });
  });

  it('reads nested name trees, raw streams and page annotations without following external links', async () => {
    const doc = await makePdf();
    const ctx = doc.context;
    const stream = ctx.register(ctx.stream(new Uint8Array([9, 7]), { Type: 'EmbeddedFile' }));
    const spec = (name: string) => ctx.register(ctx.obj({ Type: 'Filespec', F: PDFString.of(name), EF: { F: stream } }));
    const nested = spec('nested.dat');
    const external = ctx.register(ctx.obj({ Type: 'Filespec', F: PDFString.of('https://example.invalid/') }));
    const leaf = ctx.register(ctx.obj({ Names: [PDFString.of('a'), nested, PDFString.of('b'), external] }));
    doc.catalog.set(PDFName.of('Names'), ctx.obj({ EmbeddedFiles: { Kids: [leaf] } }));
    const annotation = spec('../../unsafe.txt');
    doc.getPage(0).node.addAnnot(ctx.register(ctx.obj({ Type: 'Annot', Subtype: 'FileAttachment', FS: annotation })));
    doc.getPage(0).node.set(PDFName.of('AF'), ctx.obj([nested]));
    const pdf = await attachFiles(await save(doc), [file('other.txt', 5)]);
    const entries = await extractAttachments(pdf);
    expect(entries).toHaveLength(3);
    expect(entries.map(f => f.name)).toEqual(['nested.dat', 'other.txt', '-..-unsafe.txt']);
    expect(Array.from(new Uint8Array(entries[2].bytes))).toEqual([9, 7]);
  });

  it('handles plain PDFs, rejects invalid input and enforces the session limit', async () => {
    const pdf = await save(await makePdf());
    expect(await extractAttachments(pdf)).toEqual([]);
    await expect(extractAttachments(new ArrayBuffer(3))).rejects.toThrow();
    await expect(attachFiles(pdf, [])).rejects.toThrow();
    await expect(attachFiles(pdf, Array(10).fill(file('copy.txt')))).rejects.toThrow();
    for (const operation of ['attach-files', 'extract-attachments']) {
      expect(isJobRequest({ jobId: 'test', operation, inputs: [pdf] })).toBe(true);
    }
  });
});
