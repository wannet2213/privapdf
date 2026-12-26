/**
 * Adaptasi pemrosesan piksel @imgly/background-removal 1.7.0 (AGPL-3.0).
 * https://github.com/imgly/background-removal-js
 */
export const ISNET_SIZE = 1024;

// ISNet menghitung bobot dari sudut piksel. Uint8Array membuang pecahan
// setelah interpolasi. drawImage atau Uint8ClampedArray akan membulatkannya.
export function resizeBilinear(
  data: Uint8Array | Uint8ClampedArray, channels: 1 | 4,
  width: number, height: number, outWidth: number, outHeight: number,
): Uint8Array {
  const out = new Uint8Array(outWidth * outHeight * channels);
  const scaleX = width / outWidth;
  const scaleY = height / outHeight;
  let index = 0;
  for (let y = 0; y < outHeight; y++) {
    const sy = y * scaleY;
    const top = Math.floor(sy);
    const bottom = Math.min(Math.ceil(sy), height - 1);
    const dy = sy - top;
    for (let x = 0; x < outWidth; x++) {
      const sx = x * scaleX;
      const left = Math.floor(sx);
      const right = Math.min(Math.ceil(sx), width - 1);
      const dx = sx - left;
      const a = (top * width + left) * channels;
      const b = (top * width + right) * channels;
      const c = (bottom * width + left) * channels;
      const d = (bottom * width + right) * channels;
      for (let k = 0; k < channels; k++) {
        out[index++] = (1 - dx) * (1 - dy) * data[a + k] + dx * (1 - dy) * data[b + k]
          + (1 - dx) * dy * data[c + k] + dx * dy * data[d + k];
      }
    }
  }
  return out;
}

export function isnetInput(image: ImageData): Float32Array {
  const rgba = resizeBilinear(image.data, 4, image.width, image.height, ISNET_SIZE, ISNET_SIZE);
  const plane = ISNET_SIZE * ISNET_SIZE;
  const input = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    input[i] = (rgba[4 * i] - 128) / 256;
    input[plane + i] = (rgba[4 * i + 1] - 128) / 256;
    input[2 * plane + i] = (rgba[4 * i + 2] - 128) / 256;
  }
  return input;
}

export function applyIsnetMask(image: ImageData, prediction: Float32Array) {
  const mask = Uint8Array.from(prediction, value => value * 255);
  const alpha = resizeBilinear(mask, 1, ISNET_SIZE, ISNET_SIZE, image.width, image.height);
  for (let i = 0; i < alpha.length; i++) image.data[4 * i + 3] = alpha[i];
}
