import { expect, it, vi } from 'vitest';
import { formatText, readLines } from '../../src/lib/text-export';
import { grayPixels } from '../../src/lib/image-pdf';
import { searchTools } from '../../src/tools/registry';

vi.mock('pdfjs-dist', () => ({ getDocument: vi.fn() }));

const lines = [
  { text: 'Monthly report', size: 25, y: 500 },
  { text: 'Summary', size: 18, y: 460 },
  { text: 'The main paragraph with <script>alert(1)</script> & data.', size: 12, y: 420 },
  { text: '• First item', size: 12, y: 390 }, { text: '• Last item', size: 12, y: 370 },
];
it('exports safe HTML and preserves heading levels and lists', () => {
  const html = formatText([lines], 'html');
  expect(html).toContain('<h1>Monthly report</h1>');
  expect(html).toContain('<h2>Summary</h2>');
  expect(html).not.toContain('<script>');
  expect(html).toContain('&lt;script&gt;');
  expect(html).toContain('<ul>\n<li>First item</li>\n<li>Last item</li>\n</ul>');
  const md = formatText([lines], 'md');
  expect(md).toContain('# Monthly report\n\n## Summary');
  expect(md).toContain('- First item\n- Last item');
  expect(formatText([lines], 'txt')).toContain('Summary\nThe main');
  expect(formatText([[]], 'html')).toBe('');
});
it('combines fragments of a line without breaking a word', () => {
  const item = (str: string, x: number, y = 80) => ({
    str, width: 20, height: 12, dir: 'ltr', transform: [12,0,0,12,x,y], fontName: 'F1', hasEOL: false,
  });
  expect(readLines([item('Mon', 0),item('thly',20),item('report',47),item('Body',0,30)]).map(l => l.text))
    .toEqual(['Monthly report','Body']);
});
it('stores grayscale samples and packs monochrome rows independently at odd widths', () => {
  const px = new Uint8ClampedArray([255,0,0,255, 255,255,255,255, 0,0,0,255, 255,255,255,255, 0,0,0,255, 255,255,255,255]);
  expect([...grayPixels(px,3,2,false,128)]).toEqual([77,255,0,255,0,255]);
  expect([...grayPixels(px,3,2,true,128)]).toEqual([0x40,0xa0]);
});
it.each([
  ['pdf to markdown','extract-text'],['ekstrak teks','extract-text'],['md to pdf','text-to-pdf'],
  ['monokrom','grayscale'],['rasterisasi','flatten-image'],['daftar isi','bookmarks'],
  ['sticky notes','annotate'],['verifikasi sertifikat','verify-signature'],
])('finds %s in tool search', (query, id) => expect(searchTools(query)[0]?.id).toBe(id));
