import { describe, expect, it } from 'vitest';
import { degrees, PDFDocument, PDFName, StandardFonts } from 'pdf-lib';
import { attachFiles } from '../../src/engines/attachments';
import { inspectPdf } from '../../src/engines/inspect';
import { geometry, papers, processPages } from '../../src/engines/page-tools';
import { protectPdf } from '../../src/engines/pdf-native';
import { searchTools } from '../../src/tools/registry';

async function sample(widths = [400, 300, 200], rotation = 0) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const width of widths) {
    const page = doc.addPage([width, 200]);
    page.setRotation(degrees(rotation));
    page.drawText('Office', { x: 20, y: 25, font });
  }
  return (await doc.save({ useObjectStreams: false })).buffer as ArrayBuffer;
}
async function widths(input: ArrayBuffer) {
  return (await PDFDocument.load(input)).getPages().map(p => p.getWidth());
}

describe('Page tools', () => {
  it.each(Object.entries(papers))('fits both orientations to %s', async (paper, [short, long]) => {
    const input = await sample([400, 100]);
    const output = await processPages('resize', [input], { paper });
    const [a, b] = (await PDFDocument.load(output)).getPages();
    expect(a.getWidth() * 25.4 / 72).toBeCloseTo(long);
    expect(a.getHeight() * 25.4 / 72).toBeCloseTo(short);
    expect(b.getWidth() * 25.4 / 72).toBeCloseTo(short);
    expect(b.getHeight() * 25.4 / 72).toBeCloseTo(long);
    expect(a.getMediaBox()).toEqual(a.getCropBox());
    expect(a.getCropBox().y).toBeLessThan(0);
    expect(await widths(input)).toEqual([400, 100]);
  });

  it.each([0, 90, 180, 270])('splits a cropped spread in reading order at %i degrees', async rotation => {
    const doc = await PDFDocument.load(await sample([400], rotation));
    const page = doc.getPage(0);
    page.setCropBox(10, 30, 320, 140);
    const output = await processPages('split-page', [(await doc.save()).buffer as ArrayBuffer], { layout: 'columns' });
    const [a, b] = (await PDFDocument.load(output)).getPages();
    const views = [a, b].map(geometry);
    expect(views[0].width).toBe(geometry(page).width / 2);
    expect(views[0].height).toBe(geometry(page).height);
    expect(views[0].point(0, 0)).toEqual(geometry(page).point(0, 0));
    expect(views[1].point(0, 0)).toEqual(geometry(page).point(views[0].width, 0));
  });

  it('places four poster tiles in row order', async () => {
    const output = await processPages('split-page', [await sample([400])], { layout: 'grid' });
    expect((await PDFDocument.load(output)).getPages().map(page => {
      const { x, y } = page.getCropBox();
      return [x, y];
    })).toEqual([[0, 100], [200, 100], [0, 0], [200, 0]]);
  });

  it('inserts a PDF, a blank page, and ruled paper without replacing source pages', async () => {
    const main = await sample();
    const inserted = await processPages('insert-pages', [main, await sample([90, 180])], { position: 2, kind: 'pdf' });
    expect(await widths(inserted)).toEqual([400, 90, 180, 300, 200]);
    const blank = await processPages('insert-pages', [main], { position: 1, kind: 'blank', count: 2 });
    expect(await widths(blank)).toEqual([400, 400, 400, 300, 200]);
    expect((await PDFDocument.load(blank)).getPage(0).node.Contents()).toBeUndefined();
    const lined = await processPages('insert-pages', [main], { position: 4, kind: 'lined' });
    expect((await PDFDocument.load(lined)).getPage(3).node.Contents()).toBeDefined();
    await expect(processPages('insert-pages', [main], { position: 5 })).rejects.toThrow();
    await expect(processPages('insert-pages', [main], { position: 2, kind: 'pdf' })).rejects.toThrow();
  });

  it('reverses the page tree without removing attachments', async () => {
    const main = await attachFiles(await sample(), [{ name: 'test.txt', bytes: new ArrayBuffer(5) }]);
    const reversed = await processPages('reverse', [main]);
    expect(await widths(reversed)).toEqual([200, 300, 400]);
    expect(await inspectPdf(reversed)).toMatchObject({ attachments: true, encrypted: false });
  });

  it('adds running text to rotated pages and rejects missing text', async () => {
    const input = await sample([240], 90);
    await expect(processPages('header-footer', [input])).rejects.toThrow();
    const result = await processPages('header-footer', [input], { header: 'Secret', footer: '{page} / {pages}' });
    const page = (await PDFDocument.load(result)).getPage(0);
    expect(page.getRotation().angle).toBe(90);
    expect(page.node.Resources()?.has(PDFName.of('Font'))).toBe(true);
    expect(result.byteLength).toBeGreaterThan(0);
  });

  it('rebuilds a missing xref table and trailer, and rejects unrecoverable bytes', async () => {
    const bytes = new Uint8Array(await sample());
    const offset = new TextDecoder('latin1').decode(bytes).indexOf('xref');
    expect(offset).toBeGreaterThan(0);
    const result = await processPages('repair', [bytes.slice(0, offset).buffer]);
    expect(await widths(result)).toEqual([400, 300, 200]);
    expect(new TextDecoder().decode(result.slice(-300))).toContain('/Size');
    await expect(processPages('repair', [new ArrayBuffer(8)])).rejects.toThrow();
  });

  it('reports page dimensions, actual font embedding and encryption', async () => {
    const input = await sample([400], 90);
    expect(await inspectPdf(input)).toMatchObject({
      encrypted: false, attachments: false, pages: [{ rotation: 90, width: 70.6, height: 141.1 }],
      fonts: [{ name: 'Helvetica', type: 'Type1', embedded: false }], objects: expect.any(Number),
    });
    expect(await inspectPdf(await protectPdf(input, { password: 'example' }))).toMatchObject({ encrypted: true });
  });

  it.each([
    ['F4', 'resize'], ['book split', 'split-page'], ['sisipkan pdf', 'insert-pages'],
    ['kepala halaman', 'header-footer'], ['reverse order', 'reverse'], ['compare pdf', 'compare'],
    ['xref', 'repair'], ['ekstrak gambar dari pdf', 'extract-images'], ['properti PDF', 'pdf-info'],
  ])('finds %s from the catalog', (query, id) => {
    expect(searchTools(query)[0]?.id).toBe(id);
  });
});
