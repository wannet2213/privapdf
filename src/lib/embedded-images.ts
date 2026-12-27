import { getDocument, ImageKind, OPS, type PDFPageProxy } from 'pdfjs-dist';
import { tr } from './i18n';
import type { ZipEntry } from './zip';

type Pixels = { width: number; height: number; data: Uint8Array | null; bitmap?: ImageBitmap; kind?: number };
type Tile = { x: number; y: number; w: number; h: number };
const unreadable = tr('Ada gambar yang tidak bisa dibaca.', 'An embedded image could not be decoded.');

// PDF.js has already decoded the image stream and combined any transparency mask.
// Read the image pixels directly. Page transforms and zoom must never affect the PNG.
async function encode(image: Pixels, tile?: Tile): Promise<ArrayBuffer> {
  const { data, kind, width, height } = image;
  const { x, y, w, h } = tile ?? { x: 0, y: 0, w: width, h: height };
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx || (!data && !image.bitmap) || !w || !h) throw new Error(unreadable);
  try {
    // Native JPEG decoders can return a transferable bitmap instead of a typed array.
    if (image.bitmap) ctx.drawImage(image.bitmap, x, y, w, h, 0, 0, w, h);
    const stride = Math.ceil(width / 8);
    for (let row = 0; data && row < h; row += 128) {
      const rows = Math.min(128, h - row);
      const stripe = ctx.createImageData(w, rows);
      const rgba = stripe.data;
      for (let j = 0; j < rows; j++) {
        const start = (y + row + j) * width + x;
        if (kind === ImageKind.RGBA_32BPP) {
          rgba.set(data.subarray(start * 4, (start + w) * 4), j * w * 4);
          continue;
        }
        for (let i = 0; i < w; i++) {
          const offset = (j * w + i) * 4;
          if (kind === ImageKind.RGB_24BPP) {
            const index = (start + i) * 3;
            rgba[offset] = data[index];
            rgba[offset + 1] = data[index + 1];
            rgba[offset + 2] = data[index + 2];
          } else {
            const byte = data[(y + row + j) * stride + ((x + i) >> 3)];
            const bit = byte & (128 >> ((x + i) % 8));
            rgba[offset] = rgba[offset + 1] = rgba[offset + 2] = bit ? 255 : 0;
            if (kind == null && bit) continue; // Transparent stencil background
          }
          rgba[offset + 3] = 255;
        }
      }
      ctx.putImageData(stripe, 0, row);
    }
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error(unreadable);
    return await png.arrayBuffer();
  } finally {
    canvas.width = canvas.height = 0;
  }
}

async function readImage(page: PDFPageProxy, id: string) {
  const store = id.startsWith('g_') ? page.commonObjs : page.objs;
  return new Promise<Pixels | null>(resolve => store.get(id, resolve));
}

export async function extractImages(input: ArrayBuffer, progress: (n: number, total: number) => void) {
  const task = getDocument({ data: input.slice(0), isEvalSupported: false, isOffscreenCanvasSupported: false });
  const entries: ZipEntry[] = [];
  const used = new Set<string>();
  let skipped = 0;
  try {
    const doc = await task.promise;
    for (let n = 1; n <= doc.numPages; n++) {
      progress(n, doc.numPages);
      const page = await doc.getPage(n);
      const { fnArray, argsArray } = await page.getOperatorList();
      let count = 0;
      async function add(source: string | Pixels, tile?: Tile) {
        if (typeof source === 'string') {
          if (used.has(source)) return;
          used.add(source);
        }
        const pixels = typeof source === 'string' ? await readImage(page, source) : source;
        if (!pixels) { skipped++; return; }
        const w = tile?.w ?? pixels.width, h = tile?.h ?? pixels.height;
        const name = 'p' + n + '-' + (++count) + '-' + w + 'x' + h + '.png';
        try {
          entries.push({ name, bytes: await encode(pixels, tile) });
        } catch { skipped++; }
      }
      for (let i = 0; i < fnArray.length; i++) {
        const args = argsArray[i];
        switch (fnArray[i]) {
          case OPS.paintImageXObject:
          case OPS.paintImageXObjectRepeat:
          case OPS.paintInlineImageXObject:
            await add(args[0]);
            break;
          case OPS.paintInlineImageXObjectGroup:
            for (const tile of args[1]) await add(args[0], tile);
            break;
          case OPS.paintImageMaskXObject:
          case OPS.paintImageMaskXObjectRepeat:
            await add(args[0].data);
            break;
          case OPS.paintImageMaskXObjectGroup:
            for (const mask of args[0]) await add(mask.data);
        }
      }
      page.cleanup();
    }
  } finally {
    await task.destroy();
  }
  if (!entries.length) throw new Error(skipped ? unreadable : tr('Tidak ada gambar raster di PDF ini. Untuk menyalin seluruh halaman, gunakan PDF ke gambar.', 'No raster images found. To export complete pages, use PDF to image.'));
  return { entries, skipped };
}
