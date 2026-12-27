import { PDFDocument, PDFName } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist';
import { tr } from './i18n';

export type RasterMode = 'color' | 'gray' | 'mono';

export function grayPixels(pixels: Uint8ClampedArray, width: number, height: number, mono: boolean, threshold: number) {
  const stride = mono ? Math.ceil(width / 8) : width;
  const output = new Uint8Array(stride * height);
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      const gray = (77 * pixels[i] + 150 * pixels[i+1] + 29 * pixels[i+2] + 128) >> 8;
      if (!mono) output[y * stride + x] = gray;
      else if (gray >= threshold) output[y * stride + (x >> 3)] |= 128 >> (x % 8);
    }
  }
  return output;
}

export async function imagePdf(bytes: ArrayBuffer, dpi: number, mode: RasterMode, threshold: number,
  progress: (page: number, total: number) => void) {
  const task = getDocument({ data: bytes.slice(0), isEvalSupported: false });
  const out = await PDFDocument.create();
  const canvas = document.createElement('canvas');
  const tooLarge = tr('Resolusi terlalu tinggi untuk halaman ini. Pilih DPI lebih rendah.', 'This page is too large. Choose a lower DPI.');
  try {
    const doc = await task.promise;
    for (let n = 1; n <= doc.numPages; n++) {
      progress(n, doc.numPages);
      const source = await doc.getPage(n);
      const { width, height } = source.getViewport({ scale: 1 });
      const w = Math.round(width * dpi / 72), h = Math.round(height * dpi / 72);
      if (w < 1 || h < 1 || w * h > 64_000_000 || Math.max(w, h) > 32767) throw new Error(tooLarge);
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: mode !== 'color' });
      if (!ctx) throw new Error(tooLarge);
      const viewport = source.getViewport({ scale: Math.min(w / width, h / height) });
      await source.render({ canvasContext: ctx, viewport, background: 'white' }).promise;
      if (ctx.isContextLost?.()) throw new Error(tooLarge);
      const page = out.addPage([width, height]);
      if (mode === 'color') {
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', .95));
        if (!blob) throw new Error(tooLarge);
        page.drawImage(await out.embedJpg(await blob.arrayBuffer()), { width, height });
      } else {
        const mono = mode === 'mono';
        const values = grayPixels(ctx.getImageData(0, 0, w, h).data, w, h, mono, threshold);
        const stream = out.context.flateStream(values, { Type: 'XObject', Subtype: 'Image',
          Width: w, Height: h, ColorSpace: 'DeviceGray', BitsPerComponent: mono ? 1 : 8 });
        const key = PDFName.of('Im');
        page.node.setXObject(key, out.context.register(stream));
        const content = out.context.flateStream('q ' + width + ' 0 0 ' + height + ' 0 0 cm /Im Do Q');
        page.node.addContentStream(out.context.register(content));
      }
      source.cleanup();
      canvas.width = canvas.height = 0;
    }
    return (await out.save()).buffer as ArrayBuffer;
  } finally {
    canvas.width = canvas.height = 0;
    await task.destroy();
  }
}
