import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { expect, it } from 'vitest';
import { createScanPdf } from '../../src/lib/document-scan';
import { prepareScanJpeg } from '../../src/lib/scan-jpeg';

const LANDSCAPE_JPEG = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAJABADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAYH/8QAGBABAAMBAAAAAAAAAAAAAAAAABdmpOP/xAAVAQEBAAAAAAAAAAAAAAAAAAADBP/EAB8RAAAFBAMAAAAAAAAAAAAAAAEDBBESAAIFMRQhUf/aAAwDAQACEQMRAD8ApoTsOLo1kBFk2FPAGerluSVLY8i6UXboA3vQB5X/2Q==';

it('embeds the prepared scan at its original image size when the PDF page is rotated', async () => {
  const bytes = new Uint8Array(Buffer.from(LANDSCAPE_JPEG, 'base64'));
  const photo = new Blob([bytes], { type: 'image/jpeg' });
  const file = await createScanPdf([0, 90, 180, 270].map((rotation) => ({ photo, rotation })));
  const pdf = await PDFDocument.load(await file.arrayBuffer());
  expect(pdf.getPages().map((page) => page.getWidth() > page.getHeight())).toEqual([true, false, true, false]);

  const images = pdf.context.enumerateIndirectObjects()
    .map(([, object]) => object)
    .filter((object): object is PDFRawStream => object instanceof PDFRawStream
      && object.dict.get(PDFName.of('Subtype'))?.toString() === '/Image');
  expect(images).toHaveLength(4);
  for (const image of images) {
    expect(image.dict.get(PDFName.of('Width'))?.toString()).toBe('16');
    expect(image.dict.get(PDFName.of('Height'))?.toString()).toBe('9');
    expect(image.getContents()).toEqual(bytes);
  }
});

it('removes camera metadata, retains only the EXIF orientation, and displays portrait JPEGs upright in PDFs', async () => {
  const bytes = new Uint8Array(Buffer.from(LANDSCAPE_JPEG, 'base64'));
  const privateMetadata = new Uint8Array(Buffer.from('PRIVATE CAMERA METADATA'));
  const tag = new Uint8Array([
    0xff, 0xe1, 0, 34 + privateMetadata.length, 69, 120, 105, 102, 0, 0,
    0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0,
  ]);
  const original = new Blob([bytes.slice(0, 2), tag, privateMetadata, bytes.slice(2)], { type: 'image/jpeg' });
  const sanitized = await prepareScanJpeg(original);
  expect(sanitized.orientation).toBe(6);
  expect(Buffer.from(await sanitized.photo.arrayBuffer()).includes(privateMetadata)).toBe(false);
  expect((await prepareScanJpeg(sanitized.photo)).orientation).toBe(6);

  const file = await createScanPdf([{ photo: sanitized.photo, rotation: 0, jpegOrientation: sanitized.orientation }]);
  const pdf = await PDFDocument.load(await file.arrayBuffer());
  expect(pdf.getPage(0).getWidth()).toBeLessThan(pdf.getPage(0).getHeight());
});
