import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { lang } from './i18n';

export type TextFormat = 'txt' | 'md' | 'html';
type Line = { text: string; size: number; y: number };

export function readLines(items: TextItem[]): Line[] {
  const lines: Line[] = [];
  let line: Line | undefined;
  let right = 0;
  for (const item of items) {
    const [, , a, b, x, y] = item.transform;
    const size = Math.round(Math.hypot(a, b) || item.height || 12);
    if (item.str.trim()) {
      if (!line || Math.abs(line.y - y) > size * .35) {
        line = { text: '', size, y };
        lines.push(line);
      }
      if (line.text && x - right > size * .14) line.text += ' ';
      line.text += item.str;
      right = x + item.width;
    } else if (line && item.str) line.text += ' ';
    if (item.hasEOL) line = undefined;
  }
  for (const l of lines) l.text = l.text.trim().replace(/\s+/g, ' ');
  return lines;
}

const escapeHtml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function formatText(pages: Line[][], format: TextFormat) {
  const lines = pages.flat();
  if (!lines.length) return '';
  if (format === 'txt') return pages.map(page => page.map(l => l.text).join('\n')).join('\n\n').trim();
  // Infer hierarchy from the dominant body size, including untagged PDFs.
  const counts = new Map<number, number>();
  for (const l of lines) counts.set(l.size, (counts.get(l.size) || 0) + l.text.length);
  const sizes = [...counts.keys()].sort((a, b) => b - a);
  const dominant = sizes.reduce((a, b) => counts.get(a)! > counts.get(b)! ? a : b);
  const body = Math.min(dominant, sizes.find(s => s <= 13 && s >= 9) ?? dominant);
  const headings = sizes.filter(size => size >= body * 1.16).slice(0, 6);
  const html = format === 'html';
  const text = pages.map(page => {
    const blocks: string[] = [];
    let list = false;
    for (const { text, size } of page) {
      const bullet = /^[•‣▪●*-]\s+/u.exec(text);
      const level = !bullet && text.length < 180 ? headings.indexOf(size) + 1 : 0;
      const value = escapeHtml(text.slice(bullet?.[0].length ?? 0));
      if (html) {
        if (list && !bullet) blocks.push('</ul>');
        if (bullet && !list) blocks.push('<ul>');
        const tag = bullet ? 'li' : level ? 'h' + level : 'p';
        blocks.push('<' + tag + '>' + value + '</' + tag + '>');
      } else {
        const prefix = bullet ? '- ' : level ? '#'.repeat(level) + ' ' : '';
        const literal = value.replace(/[\\*_`[\]#~|]/g, '\\$&');
        blocks.push((blocks.length && !(list && bullet) ? '\n' : '') + prefix + literal);
      }
      list = !!bullet;
    }
    if (html && list) blocks.push('</ul>');
    return blocks.join('\n');
  }).filter(Boolean).join(html ? '\n<hr>\n' : '\n\n---\n\n');
  return html ? '<!doctype html>\n<html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
    escapeHtml(lines[0].text) + '</title><style>body{font:17px/1.55 system-ui;max-width:72ch;margin:3em auto;padding:0 1em;overflow-wrap:anywhere}h1,h2,h3{line-height:1.2}hr{break-after:page}</style></head><body>\n' +
    text + '\n</body></html>' : text;
}
