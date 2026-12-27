import { afterEach, expect, it, vi } from 'vitest';
import { getDocument, ImageKind, OPS } from 'pdfjs-dist';
import { extractImages } from '../../src/lib/embedded-images';

vi.mock('pdfjs-dist', () => ({
  getDocument: vi.fn(),
  ImageKind: { RGB_24BPP: 2, RGBA_32BPP: 3 },
  OPS: { paintImageXObject: 85, paintInlineImageXObject: 86, paintImageXObjectRepeat: 88 },
}));

afterEach(() => vi.restoreAllMocks());

function mockPage(fnArray: number[], argsArray: unknown[][], bitmap?: object) {
  const page = {
    getOperatorList: async () => ({ fnArray, argsArray }),
    objs: { get: (_id: string, callback: Function) => callback(bitmap) },
    cleanup: vi.fn(), render: vi.fn(),
  };
  const task = { promise: Promise.resolve({ numPages: 1, getPage: async () => page }), destroy: vi.fn() };
  vi.mocked(getDocument).mockReturnValue(task as unknown as ReturnType<typeof getDocument>);
  return { page, task };
}

it('extracts native JPEG bitmaps and inline RGB at their own sizes without rendering the page', async () => {
  const image = { width: 1200, height: 800, bitmap: {}, data: null };
  const inline = { width: 1, height: 1, kind: ImageKind.RGB_24BPP, data: new Uint8Array([40, 50, 60]) };
  const { page, task } = mockPage(
    [OPS.paintImageXObject, OPS.paintImageXObjectRepeat, OPS.paintInlineImageXObject],
    [['img_1'], ['img_1'], [inline]], image,
  );
  const ctx = {
    drawImage: vi.fn(), putImageData: vi.fn(),
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(cb =>
    cb({ arrayBuffer: async () => new ArrayBuffer(8) } as Blob));
  const { entries, skipped } = await extractImages(new ArrayBuffer(5), vi.fn());
  expect(skipped).toBe(0);
  expect(entries.map(e => e.name)).toEqual(['p1-1-1200x800.png', 'p1-2-1x1.png']);
  expect(ctx.drawImage).toHaveBeenCalledWith(image.bitmap, 0, 0, 1200, 800, 0, 0, 1200, 800);
  expect(ctx.putImageData.mock.calls[0][0].data).toEqual(new Uint8ClampedArray([40, 50, 60, 255]));
  expect(page.render).not.toHaveBeenCalled();
  expect(page.cleanup).toHaveBeenCalled();
  expect(task.destroy).toHaveBeenCalled();
});

it('reports a PDF with no raster images and releases the document', async () => {
  const { task } = mockPage([], []);
  await expect(extractImages(new ArrayBuffer(2), vi.fn())).rejects.toThrow(/Tidak ada gambar/);
  expect(task.destroy).toHaveBeenCalled();
});
