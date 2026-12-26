import { degrees, PDFDocument, PageSizes } from 'pdf-lib';
import { detectDocumentQuad, isDocumentQuad, warpDocument, type DocumentQuad } from './document-geometry';
import { tr } from './i18n';
import { enhanceScanPixels, type ScanFilter } from './scan-enhancement';
import { prepareScanJpeg } from './scan-jpeg';
import { MAX_FILE_SIZE } from './validation';

const THUMBNAIL_EDGE = 144;
const DETECTION_EDGE = 360;
const CORNER_RETRY_EDGE = 540;
const WARP_BAND_ROWS = 256;
export type ScanImage = { photo: Blob; filter: ScanFilter; quad: DocumentQuad | null };
type ScanRaster = { photo: Blob; thumbnail: Blob; width: number; height: number };
export type ScanPhoto = ScanRaster & { detectedQuad: DocumentQuad | null; edited?: ScanRaster; jpegOrientation?: number; normalizeOnExport?: boolean };

function limitDimensions(width: number, height: number, maxEdge: number) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
}

const resolutionError = (width: number, height: number) => new Error(tr(
  `Browser atau perangkat ini tidak bisa memproses foto ${width} × ${height} piksel pada resolusi asli.`,
  `This browser or device can't process the ${width} × ${height} pixel photo at full resolution.`,
));

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    releaseCanvas(canvas);
    throw resolutionError(width, height);
  }
  if (width > 4096 || height > 4096) {
    // A context can exist even when the browser refuses to allocate its large surface.
    try {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 1, 1);
      if (ctx.getImageData(0, 0, 1, 1).data[0] !== 255) throw resolutionError(width, height);
    } catch {
      releaseCanvas(canvas);
      throw resolutionError(width, height);
    }
  }
  return { canvas, ctx };
}

function releaseCanvas(canvas: HTMLCanvasElement) {
  canvas.width = canvas.height = 0;
}

function drawPhoto(source: CanvasImageSource, width: number, height: number, maxEdge = Infinity) {
  const size = limitDimensions(width, height, maxEdge);
  const { canvas, ctx } = makeCanvas(size.width, size.height);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, size.width, size.height);
  return { canvas, ctx };
}

function encodePhoto(canvas: HTMLCanvasElement, format = 'image/jpeg', quality = 0.96): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (blob?.type === format) resolve(blob);
    else reject(resolutionError(canvas.width, canvas.height));
  }, format, quality));
}

async function makeThumbnail(source: CanvasImageSource, width: number, height: number) {
  const { canvas } = drawPhoto(source, width, height, THUMBNAIL_EDGE);
  try {
    return await encodePhoto(canvas, 'image/jpeg', 0.85);
  } finally {
    releaseCanvas(canvas);
  }
}

async function decodeScanPhoto(photo: Blob, message = tr('Browser ini tidak bisa membuka foto tersebut.', 'Your browser couldn\'t open this photo.')) {
  try {
    const source = await createImageBitmap(photo);
    return { source, width: source.width, height: source.height, close: () => source.close() };
  } catch {
    // Some browsers can display HEIC in an image element even when ImageBitmap decoding fails.
    const url = URL.createObjectURL(photo);
    const source = new Image();
    try {
      await new Promise<void>((resolve, reject) => {
        source.onload = () => resolve();
        source.onerror = reject;
        source.src = url;
      });
      return { source, width: source.naturalWidth, height: source.naturalHeight, close: () => URL.revokeObjectURL(url) };
    } catch {
      URL.revokeObjectURL(url);
      throw new Error(message);
    }
  }
}

function detectEdges(source: CanvasImageSource, width: number, height: number, maxEdge = DETECTION_EDGE): DocumentQuad | null {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!ctx) return null;
  const size = limitDimensions(width, height, maxEdge);
  canvas.width = size.width;
  canvas.height = size.height;
  try {
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return detectDocumentQuad(frame.data, frame.width, frame.height);
  } finally {
    releaseCanvas(canvas);
  }
}

export async function detectScanPhotoCorners(photo: Blob): Promise<DocumentQuad | null> {
  const { source, width, height, close } = await decodeScanPhoto(photo);
  try {
    return detectEdges(source, width, height) ?? detectEdges(source, width, height, CORNER_RETRY_EDGE);
  } finally {
    close();
  }
}

function correctPerspective(source: ReturnType<typeof makeCanvas>, quad: DocumentQuad) {
  if (!isDocumentQuad(quad)) throw new Error(tr('Geser penanda ke empat sudut halaman. Pastikan garis tepinya tidak bersilangan.', 'Move the markers to the four corners of the page. Make sure the edges don\'t cross.'));
  const { width, height } = source.canvas;
  const distance = (a: number, b: number) => Math.hypot((quad[a].x - quad[b].x) * width, (quad[a].y - quad[b].y) * height);
  const outputWidth = Math.max(1, Math.round(Math.max(distance(0, 1), distance(3, 2))));
  const outputHeight = Math.max(1, Math.round(Math.max(distance(0, 3), distance(1, 2))));
  const pixels = source.ctx.getImageData(0, 0, width, height);
  releaseCanvas(source.canvas);
  const output = makeCanvas(outputWidth, outputHeight);
  try {
    let band = output.ctx.createImageData(outputWidth, Math.min(WARP_BAND_ROWS, outputHeight));
    for (let top = 0; top < outputHeight; top += band.height) {
      if (top + band.height > outputHeight) band = output.ctx.createImageData(outputWidth, outputHeight - top);
      warpDocument(pixels, band, quad, top, outputHeight);
      output.ctx.putImageData(band, 0, top);
    }
    return output;
  } catch (error) {
    releaseCanvas(output.canvas);
    throw error;
  }
}

async function makeScanRaster(canvas: HTMLCanvasElement, filter: ScanFilter): Promise<ScanRaster> {
  // Lossless encoding keeps the adaptive filter's black-and-white edges sharp.
  const photo = await encodePhoto(canvas, filter === 'adaptive' ? 'image/png' : 'image/jpeg', filter === 'color' ? 0.96 : 0.98);
  return { photo, thumbnail: await makeThumbnail(canvas, canvas.width, canvas.height), width: canvas.width, height: canvas.height };
}

async function renderScanCanvas(input: ReturnType<typeof makeCanvas>, quad: DocumentQuad | null, filter: ScanFilter) {
  let output = input;
  try {
    if (quad) {
      output = correctPerspective(output, quad);
    }
    if (filter !== 'color') {
      const { canvas, ctx } = output;
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      enhanceScanPixels(pixels, filter);
      ctx.putImageData(pixels, 0, 0);
    }
    return await makeScanRaster(output.canvas, filter);
  } finally {
    releaseCanvas(output.canvas);
  }
}

export async function renderScanAppearance({ photo, quad, filter }: ScanImage): Promise<ScanRaster | undefined> {
  if (!quad && filter === 'color') return;
  const { source, width, height, close } = await decodeScanPhoto(photo);
  let input: ReturnType<typeof makeCanvas>;
  try {
    input = drawPhoto(source, width, height);
  } finally {
    close();
  }
  return renderScanCanvas(input, quad, filter);
}

export async function importScanPhoto(file: File): Promise<ScanPhoto> {
  if (!file.size) throw new Error(tr('Foto dari kamera tidak bisa dibaca. Coba ambil foto lagi.', 'We couldn\'t read the camera photo. Try taking another one.'));
  if (file.size > MAX_FILE_SIZE) throw new Error(tr('Ukuran foto melebihi 50 MB. Pilih foto yang lebih kecil.', 'This photo is over 50 MB. Choose a smaller photo.'));
  const bytes = new Uint8Array(await file.slice(0, 40).arrayBuffer());
  const starts = (...prefix: number[]) => prefix.every((byte, i) => bytes[i] === byte);
  const tag = (offset: number) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
  const mime = starts(0xff, 0xd8, 0xff) ? 'image/jpeg'
    : starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a) ? 'image/png'
    : tag(0) === 'RIFF' && tag(8) === 'WEBP' ? 'image/webp'
    : tag(4) === 'ftyp' && ['heic', 'heix', 'mif1', 'msf1', 'hevc', 'hevx'].includes(tag(8)) ? 'image/heic' : '';
  if (!mime) throw new Error(tr('Pilih foto JPG, PNG, WebP, atau HEIC.', 'Choose a JPG, PNG, WebP, or HEIC photo.'));
  const invalid = tr(`Foto ${file.name} tidak bisa dibuka. Coba gunakan JPEG jika browser tidak mendukung format foto dari kamera.`, `We couldn't open ${file.name}. Try JPEG if your browser doesn't support your camera's format.`);
  const jpeg = mime === 'image/jpeg' ? await prepareScanJpeg(file).catch(() => { throw new Error(invalid); }) : undefined;
  const photo = jpeg?.photo ?? file.slice(0, file.size, mime);
  const { source, width, height, close } = await decodeScanPhoto(photo, invalid);
  try {
    const thumbnail = await makeThumbnail(source, width, height);
    return { photo, thumbnail, width, height, detectedQuad: null, jpegOrientation: jpeg?.orientation, normalizeOnExport: !jpeg };
  } finally {
    close();
  }
}

type ScanPdfPage = { photo: Blob; rotation: number; jpegOrientation?: number; normalizeOnExport?: boolean };

async function normalizeForPdf(photo: Blob) {
  const { source, width, height, close } = await decodeScanPhoto(photo);
  let canvas: HTMLCanvasElement;
  try {
    canvas = drawPhoto(source, width, height).canvas;
  } finally {
    close();
  }
  try {
    return await encodePhoto(canvas);
  } finally {
    releaseCanvas(canvas);
  }
}

export async function createScanPdf(pages: readonly ScanPdfPage[]): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.setProducer('PrivaPDF');
  const [shortEdge, longEdge] = PageSizes.A4;
  const margin = 18;

  for (const { photo, rotation, jpegOrientation = 1, normalizeOnExport } of pages) {
    const raster = normalizeOnExport ? await normalizeForPdf(photo) : photo;
    const bytes = await raster.arrayBuffer();
    const image = raster.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    // Flush this image now to avoid keeping all expanded PNG pages in memory.
    await image.embed();
    const angle = (rotation + ([0, 0, 180, 180, 270, 90, 90, 270][jpegOrientation - 1] ?? 0)) % 360;
    const mirrored = [2, 4, 5, 7].includes(jpegOrientation);
    const sideways = angle % 180 !== 0;
    const visibleWidth = sideways ? image.height : image.width;
    const visibleHeight = sideways ? image.width : image.height;
    const page = pdf.addPage(visibleWidth > visibleHeight ? [longEdge, shortEdge] : [shortEdge, longEdge]);
    const scale = Math.min((page.getWidth() - margin * 2) / visibleWidth, (page.getHeight() - margin * 2) / visibleHeight);
    const left = (page.getWidth() - visibleWidth * scale) / 2;
    const bottom = (page.getHeight() - visibleHeight * scale) / 2;
    const width = image.width * scale;
    const x = angle === 180 || angle === 270 ? left + visibleWidth * scale : left;
    const y = angle === 90 || angle === 180 ? bottom + visibleHeight * scale : bottom;
    // Apply the camera's EXIF orientation and page rotation without re-encoding the JPEG.
    page.drawImage(image, {
      x: x + (mirrored ? width * Math.cos(angle * Math.PI / 180) : 0),
      y: y - (mirrored ? width * Math.sin(angle * Math.PI / 180) : 0),
      width: mirrored ? -width : width,
      height: image.height * scale,
      rotate: degrees(-angle),
    });
  }
  return new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' });
}
