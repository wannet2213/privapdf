const JPEG_START = new Uint8Array([0xff, 0xd8]);

function exifOrientation(payload: Uint8Array): number {
  if (payload.length < 14 || String.fromCharCode(...payload.subarray(0, 6)) !== 'Exif\0\0') return 1;
  const view = new DataView(payload.buffer, payload.byteOffset + 6, payload.length - 6);
  const order = view.getUint16(0);
  const little = order === 0x4949;
  if ((order !== 0x4d4d && !little) || view.getUint16(2, little) !== 42) return 1;
  const ifd = view.getUint32(4, little);
  if (ifd + 2 > view.byteLength) return 1;
  const entries = view.getUint16(ifd, little);
  for (let i = 0; i < entries; i++) {
    const offset = ifd + 2 + i * 12;
    if (offset + 12 > view.byteLength) break;
    if (view.getUint16(offset, little) !== 0x0112) continue;
    if (view.getUint16(offset + 2, little) !== 3 || view.getUint32(offset + 4, little) !== 1) return 1;
    const value = view.getUint16(offset + 8, little);
    return value >= 1 && value <= 8 ? value : 1;
  }
  return 1;
}

function orientationTag(value: number): Uint8Array<ArrayBuffer> {
  // Replace EXIF with an IFD containing only the orientation needed by the image preview.
  return new Uint8Array([
    0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 0x4d, 0x4d, 0, 42,
    0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, value, 0, 0, 0, 0, 0, 0,
  ]);
}

export async function prepareScanJpeg(source: Blob): Promise<{ photo: Blob; orientation: number }> {
  const bytes = new Uint8Array(await source.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Invalid JPEG.');
  const parts: BlobPart[] = [];
  let orientation = 1;
  let start = 2;
  let offset = 2;
  let inScan = false;

  while (offset < bytes.length) {
    const markerStart = inScan ? bytes.indexOf(0xff, offset) : offset;
    if (markerStart < 0 || bytes[markerStart] !== 0xff) break;
    offset = markerStart + 1;
    while (bytes[offset] === 0xff) offset++;
    const marker: number = bytes[offset++];

    // Preserve stuffed bytes and restart markers inside entropy-coded scans.
    if (inScan && (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7))) continue;
    if (marker === 0xd9 && markerStart > 2) {
      parts.push(source.slice(start, offset));
      return {
        photo: new Blob(orientation === 1 ? [JPEG_START, ...parts] : [JPEG_START, orientationTag(orientation), ...parts], { type: 'image/jpeg' }),
        orientation,
      };
    }
    if (offset + 2 > bytes.length) break;
    const length = bytes[offset] * 256 + bytes[offset + 1];
    const end = offset + length;
    if (length < 2 || end > bytes.length) break;
    if (marker === 0xe1 && orientation === 1) orientation = exifOrientation(bytes.subarray(offset + 2, end));
    // Color profiles and Adobe's color-transform indicator affect image decoding.
    const keepColorProfile = marker === 0xe2 && String.fromCharCode(...bytes.subarray(offset + 2, Math.min(end, offset + 14))) === 'ICC_PROFILE\0';
    const keepColorTransform = marker === 0xee && String.fromCharCode(...bytes.subarray(offset + 2, Math.min(end, offset + 7))) === 'Adobe';
    if (((marker >= 0xe0 && marker <= 0xef) || marker === 0xfe) && !keepColorProfile && !keepColorTransform) {
      if (start < markerStart) parts.push(source.slice(start, markerStart));
      start = end;
    }
    offset = end;
    inScan = marker === 0xda;
  }
  throw new Error('Invalid JPEG.');
}
