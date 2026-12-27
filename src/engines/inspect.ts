import { PDFArray, PDFDict, PDFDocument, PDFName, PDFStream } from 'pdf-lib';
import { geometry, papers } from './page-tools';
import { tr } from '../lib/i18n';

const key = PDFName.of;
function name(dict: PDFDict, field: string) {
  const value = dict.lookup(key(field));
  return value instanceof PDFName ? value.decodeText() : undefined;
}

export async function inspectPdf(input: ArrayBuffer) {
  const version = new TextDecoder().decode(input.slice(0, 16)).match(/%PDF-([\d.]+)/)?.[1] ?? '—';
  const doc = await PDFDocument.load(input, { updateMetadata: false, ignoreEncryption: true });
  // Encrypted object streams cannot be interpreted reliably without a password.
  if (doc.isEncrypted) return { version, encrypted: true } as const;
  const objects = doc.context.enumerateIndirectObjects();
  const fonts = new Map<string, { name: string; type: string; embedded: boolean }>();
  let attachments = false;
  const seen = new Set<PDFDict | PDFArray>();
  // A resource dictionary can contain direct font dictionaries as well as references.
  const pending = objects.map(([, object]) => object);
  while (pending.length) {
    const obj = pending.pop();
    const dict = obj instanceof PDFStream ? obj.dict : obj;
    if (!(dict instanceof PDFDict || dict instanceof PDFArray) || seen.has(dict)) continue;
    seen.add(dict);
    if (dict instanceof PDFArray) {
      for (const value of dict.asArray()) pending.push(value);
      continue;
    }
    for (const value of dict.values()) pending.push(value);
    if (name(dict, 'Type') === 'EmbeddedFile' || dict.has(key('EF'))) attachments = true;
    if (name(dict, 'Type') !== 'Font') continue;
    const type = name(dict, 'Subtype') ?? '—';
    if (type.startsWith('CIDFont')) continue; // Covered by the parent Type0 font.
    const children = dict.lookup(key('DescendantFonts'));
    const child = children instanceof PDFArray ? children.lookup(0) : undefined;
    const font = child instanceof PDFDict ? child : dict;
    const descriptor = font.lookup(key('FontDescriptor'));
    const embedded = type === 'Type3' || (descriptor instanceof PDFDict &&
      ['FontFile', 'FontFile2', 'FontFile3'].some(field => descriptor.lookup(key(field)) instanceof PDFStream));
    const fontName = name(dict, 'BaseFont') ?? name(font, 'BaseFont') ?? name(dict, 'Name') ?? '—';
    const format = child instanceof PDFDict ? type + ' / ' + name(child, 'Subtype') : type;
    fonts.set(JSON.stringify([fontName, format, embedded]), { name: fontName, type: format, embedded });
  }
  const pages = doc.getPages().map(page => {
    const { width, height, unit, rotation } = geometry(page);
    const mm = (value: number) => Math.round(value * unit * 25.4 / 72 * 10) / 10;
    const w = mm(width), h = mm(height);
    const paper = Object.entries(papers).find(([, [a, b]]) =>
      Math.abs(Math.min(w, h) - a) < 1 && Math.abs(Math.max(w, h) - b) < 1)?.[0];
    return { width: w, height: h, rotation, paper: paper ?? tr('Kustom', 'Custom') };
  });
  return { version: name(doc.catalog, 'Version') ?? version, encrypted: false, attachments,
    objects: objects.length, pages, fonts: [...fonts.values()] } as const;
}
export type PdfInfo = Awaited<ReturnType<typeof inspectPdf>>;
