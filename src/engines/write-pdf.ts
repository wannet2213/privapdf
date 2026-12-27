import { PDFDocument, degrees, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { marked, type Token, type Tokens } from 'marked';
import { tr } from '../lib/i18n';
import { loadFontBytes } from './pdf-native';
import { papers } from './page-tools';

type Span = { text: string; bold?: boolean; code?: boolean; italic?: boolean };
type Block = { spans: Span[]; level?: number; indent?: number; rule?: boolean; quote?: boolean };

// Consume tokens, never inject HTML into the editor or request external images.
function inline(tokens: Token[], style: Omit<Span, 'text'> = {}): Span[] {
  return tokens.flatMap((t): Span[] => {
    if (t.type === 'br') return [{ text: '\n' }];
    if (t.type === 'image') return [{ text: t.text || t.href }];
    if ('tokens' in t && t.tokens?.length) return inline(t.tokens, { bold: style.bold || t.type === 'strong', italic: style.italic || t.type === 'em' });
    // Undo the exporter's HTML escaping once, after parsing, and only for prose.
    if (t.type === 'text') return [{ ...style, text: t.text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&') }];
    return [{ ...style, text: 'text' in t ? t.text : t.raw, code: t.type === 'codespan' }];
  });
}

function blocks(tokens: Token[], indent = 0): Block[] {
  const result: Block[] = [];
  for (const t of tokens) {
    if (t.type === 'space') continue;
    if (t.type === 'hr') result.push({ spans: [], rule: true });
    else if (t.type === 'list') {
      const list = t as Tokens.List;
      list.items.forEach((item, i) => {
        const children = blocks(item.tokens, indent + 16);
        if (children.length) children[0].spans.unshift({ text: list.ordered ? (Number(list.start) + i) + '.  ' : '•  ', bold: true });
        result.push(...children);
      });
    } else if (t.type === 'blockquote') {
      result.push(...blocks(t.tokens ?? [], indent + 14).map(block => ({ ...block, quote: true })));
    } else if (t.type === 'table') {
      const table = t as Tokens.Table;
      [table.header, ...table.rows].forEach((row, i) => result.push({ spans: [{ text: row.map(cell => cell.text).join('   |   '), bold: !i }] }));
    } else if (t.type !== 'def') {
      result.push({ indent, level: t.type === 'heading' ? t.depth : 0,
        spans: 'tokens' in t && t.tokens?.length ? inline(t.tokens) : [{ text: 'text' in t ? t.text : t.raw, code: t.type === 'code' }] });
    }
  }
  return result;
}

export async function writePdf(source: string, markdown: boolean, paper: keyof typeof papers, size: number) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [normal, bold, mono] = await Promise.all(['dm-sans', 'dm-sans-bold', 'dm-mono'].map(async name => {
    const bytes = await loadFontBytes(name);
    if (!bytes) throw new Error(tr('Font tidak bisa dimuat. Muat ulang halaman.', 'Could not load the fonts. Reload this page.'));
    return doc.embedFont(bytes, { subset: true });
  }));
  const content: Block[] = markdown ? blocks(marked.lexer(source)) :
    source.trimEnd().replace(/\r\n?/g, '\n').split('\n').map(text => ({ spans: [{ text }] }));
  if (!content.length) throw new Error(tr('Belum ada teks untuk diekspor.', 'Enter some text to export.'));
  const [w, h] = papers[paper].map(mm => mm * 72 / 25.4);
  const margin = 48;
  let page = doc.addPage([w, h]);
  let y = h - margin;
  const ink = rgb(.09, .14, .22);
  const missing = new Set<string>();
  const glyphs = new Map([normal, bold, mono].map(font => [font, new Set(font.getCharacterSet())]));
  const widths = new Map<string, number>();
  for (const block of content) {
    const title = !!block.level;
    const pt = size * (block.level ? [1, 2, 1.6, 1.32, 1.18, 1.1, 1][block.level] : 1);
    const leading = pt * 1.45;
    const left = margin + Math.min(block.indent ?? 0, w / 3);
    let x = left;
    if (title && y !== h - margin) y -= size;
    function ensureRoom(extra = 0) {
      if (y - leading - extra < margin) { page = doc.addPage([w, h]); y = h - margin; }
    }
    ensureRoom(title ? size * 1.5 : 0);
    if (block.rule) {
      page.drawLine({ start: { x, y: y - 5 }, end: { x: w - margin, y: y - 5 }, thickness: 1, color: rgb(.74, .79, .85) });
      y -= 16;
      continue;
    }
    // Combine words of the same style into a single selectable PDF text run.
    for (const span of block.spans) {
      const font = span.code ? mono : span.bold || title ? bold : normal;
      for (const ch of span.text) if (!/\s/.test(ch) && !glyphs.get(font)!.has(ch.codePointAt(0)!)) missing.add(ch);
      let run = '', start = x;
      const flush = () => {
        if (run.trim()) page.drawText(run.trimEnd(), { x: start, y: y - pt, size: pt, font,
          color: block.quote ? rgb(.21,.35,.55) : ink, ySkew: degrees(span.italic ? 12 : 0) });
        run = '';
      };
      const newline = () => { flush(); start = x = left; y -= leading; };
      function draw(word: string) {
        const key = font.name + ':' + word;
        let em = widths.get(key);
        if (em == null) {
          em = font.widthOfTextAtSize(word, 1);
          if (word.length < 80) widths.set(key, em);
        }
        const width = em * pt;
        if (x + width > w - margin && x > left) newline();
        if (x === left && !word.trim() && font !== mono && markdown) return;
        if (width > w - margin - left && [...word].length > 1) {
          for (const ch of word) draw(ch);
          return;
        }
        ensureRoom();
        run += word;
        x += width;
      }
      for (const word of span.text.replace(/\t/g, '    ').split(/(\n| +)/)) {
        if (word === '\n') newline();
        else if (word) draw(word);
      }
      flush();
    }
    y -= leading;
    if (markdown) y -= title ? 5 : 6;
  }
  return { bytes: (await doc.save()).buffer as ArrayBuffer, missing: [...missing].slice(0, 10).join(' ') };
}
