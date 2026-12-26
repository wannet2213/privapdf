import {
  PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFRawStream, PDFString,
  decodePDFRawStream, type PDFObject,
} from 'pdf-lib';
import { tr } from '../lib/i18n';
import { MAX_FILE_SIZE, MAX_TOTAL_SIZE, safeName, validateCount } from '../lib/validation';
import { arrayAt, dictAt } from './pdf-native';

type Entry = { key: PDFString | PDFHexString; spec: PDFObject };
type Attachment = { name: string; bytes: ArrayBuffer };

async function openPdf(bytes: ArrayBuffer) {
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch {
    throw new Error(tr('PDF ini tidak bisa dibuka. Periksa apakah filenya rusak atau terkunci.',
      'We couldn\'t open this PDF. Check whether it\'s damaged or locked.'));
  }
}

// A PDF name tree can have multiple levels. Keep the original keys and references
// when adding files, including file specifications with no embedded stream.
function namedFiles(doc: PDFDocument) {
  const { catalog, context } = doc;
  const names = catalog.lookupMaybe(PDFName.of('Names'), PDFDict);
  const root = names?.lookupMaybe(PDFName.of('EmbeddedFiles'), PDFDict);
  const pending = root ? [root] : [];
  const visited = new Set<PDFDict>();
  const entries: Entry[] = [];
  while (pending.length) {
    const node = pending.pop()!;
    if (visited.has(node)) continue;
    visited.add(node);
    const pairs = node.lookupMaybe(PDFName.of('Names'), PDFArray);
    if (pairs) {
      for (let i = 0; i < pairs.size(); i += 2) {
        const key = pairs.lookup(i);
        const spec = pairs.get(i + 1);
        if (!(key instanceof PDFString || key instanceof PDFHexString) || !spec) {
          throw new Error(tr('Daftar lampiran di PDF ini rusak.', 'The attachment list in this PDF is damaged.'));
        }
        entries.push({ key, spec });
      }
    }
    const kids = node.lookupMaybe(PDFName.of('Kids'), PDFArray);
    if (kids) {
      for (let i = kids.size() - 1; i >= 0; i--) pending.push(kids.lookup(i, PDFDict));
    }
  }
  return entries;
}

function filename(spec: PDFDict) {
  for (const key of ['UF', 'F', 'Unix', 'DOS', 'Mac']) {
    const value = spec.lookup(PDFName.of(key));
    if (value instanceof PDFHexString || value instanceof PDFString) return value.decodeText();
  }
}

function uniqueName(raw: string, used: Set<string>) {
  const name = safeName(raw).replace(/[\u202a-\u202e\u2066-\u2069]/g, '').trim() || 'attachment';
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  let result = name;
  let suffix = 2;
  while (used.has(result.toLowerCase()) || result === '__proto__' || result === '.' || result === '..') {
    result = `${stem}-${suffix++}${ext}`;
  }
  used.add(result.toLowerCase());
  return result;
}

// Name tree keys are ordered by their encoded bytes, not the display language.
function compareKeys(a: Entry, b: Entry) {
  const left = a.key.asBytes();
  const right = b.key.asBytes();
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return left.length - right.length;
}

export async function attachFiles(pdf: ArrayBuffer, files: Attachment[]) {
  validateCount([{ size: pdf.byteLength }, ...files.map((file) => ({ size: file.bytes.byteLength }))]);
  if (pdf.byteLength > MAX_FILE_SIZE || !files.length || files.some((file) => file.bytes.byteLength > MAX_FILE_SIZE)) {
    throw new Error(tr('Ukuran PDF dan tiap lampiran maksimal 50 MB per file.', 'The 50 MB limit applies to the PDF and to each attachment.'));
  }
  const doc = await openPdf(pdf);
  const { context, catalog } = doc;
  const entries = namedFiles(doc);
  const used = new Set<string>();
  for (const { key, spec } of entries) {
    used.add(key.decodeText().toLowerCase());
    const dict = dictAt(context, spec);
    if (dict) used.add(filename(dict)?.toLowerCase() ?? '');
  }
  const associated = catalog.lookupMaybe(PDFName.of('AF'), PDFArray) ?? context.obj([]);
  for (const file of files) {
    const name = PDFHexString.fromText(uniqueName(file.name, used));
    const stream = context.flateStream(new Uint8Array(file.bytes), {
      Type: 'EmbeddedFile', Params: { Size: file.bytes.byteLength },
    });
    const ref = context.register(stream);
    const spec = context.register(context.obj({
      Type: 'Filespec', F: name, UF: name, EF: { F: ref, UF: ref }, AFRelationship: 'Supplement',
    }));
    entries.push({ key: name, spec });
    associated.push(spec);
  }
  const names = catalog.lookupMaybe(PDFName.of('Names'), PDFDict) ?? context.obj({});
  const pairs = entries.sort(compareKeys).flatMap(({ key, spec }) => [key, spec]);
  names.set(PDFName.of('EmbeddedFiles'), context.obj({ Names: pairs }));
  catalog.set(PDFName.of('Names'), names);
  catalog.set(PDFName.of('AF'), associated);
  const output = await doc.save({ updateFieldAppearances: false });
  if (output.byteLength > MAX_TOTAL_SIZE) {
    throw new Error(tr('PDF baru melebihi 120 MB. Hapus beberapa lampiran dan coba lagi.', 'The new PDF exceeds 120 MB. Remove some attachments and try again.'));
  }
  return output.buffer as ArrayBuffer;
}

function readStream(stream: PDFRawStream, remaining: number): ArrayBuffer {
  const decoder = decodePDFRawStream(stream);
  // Size metadata is optional. Bound the actual decoded contents before copying.
  let size = 0;
  for (;;) {
    const chunk = decoder.getBytes(65536);
    size += chunk.byteLength;
    if (size > remaining) throw new Error(tr('Ukuran semua lampiran melebihi 120 MB setelah diekstrak.', 'The extracted attachments total more than 120 MB.'));
    if (chunk.byteLength < 65536) break;
  }
  if (!size) return new ArrayBuffer(0);
  decoder.reset();
  return decoder.getBytes(size).slice().buffer as ArrayBuffer;
}

export async function extractAttachments(pdf: ArrayBuffer): Promise<Attachment[]> {
  const doc = await openPdf(pdf);
  const { context, catalog } = doc;
  const seen = new Set<PDFDict>();
  const used = new Set<string>();
  const result: Attachment[] = [];
  let remaining = MAX_TOTAL_SIZE;
  function add(raw: PDFObject | undefined, fallback = 'attachment') {
    const spec = dictAt(context, raw);
    if (!spec || seen.has(spec)) return;
    seen.add(spec);
    const embedded = dictAt(context, spec.get(PDFName.of('EF')));
    if (!embedded) return;
    for (const key of ['UF', 'F', 'Unix', 'DOS', 'Mac']) {
      const stream = embedded.lookup(PDFName.of(key));
      if (!(stream instanceof PDFRawStream)) continue;
      const name = uniqueName(filename(spec) || fallback, used);
      const bytes = readStream(stream, remaining);
      remaining -= bytes.byteLength;
      result.push({ name, bytes });
      return;
    }
  }
  for (const entry of namedFiles(doc)) add(entry.spec, entry.key.decodeText());
  for (const spec of arrayAt(context, catalog.get(PDFName.of('AF'))) ?? []) add(spec);
  for (const page of doc.getPages()) {
    for (const spec of arrayAt(context, page.node.get(PDFName.of('AF'))) ?? []) add(spec);
    for (const ref of page.node.Annots()?.asArray() ?? []) {
      const annotation = dictAt(context, ref);
      if (annotation?.lookup(PDFName.of('Subtype')) === PDFName.of('FileAttachment')) {
        add(annotation.get(PDFName.of('FS')));
      }
    }
  }
  return result;
}
