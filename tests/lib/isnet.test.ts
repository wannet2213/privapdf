import { describe, expect, it } from 'vitest';
import { applyIsnetMask, isnetInput, ISNET_SIZE, resizeBilinear } from '../../src/lib/isnet';

describe('ISNet', () => {
  it('menginterpolasi dari sudut piksel dan membuang pecahan, termasuk di tepi gambar', () => {
    const result = resizeBilinear(new Uint8Array([0, 5, 10, 20]), 1, 2, 2, 4, 4);
    expect(Array.from(result)).toEqual([
      0, 2, 5, 5,
      5, 8, 12, 12,
      10, 15, 20, 20,
      10, 15, 20, 20,
    ]);
  });

  it('menormalkan kanal RGB secara terpisah tanpa memasukkan alfa', () => {
    const image = { width: 2, height: 1, data: new Uint8ClampedArray([0, 128, 255, 0, 254, 64, 128, 255]) } as ImageData;
    const input = isnetInput(image);
    const plane = 1024 * 1024;
    expect(input.length).toBe(3 * plane);
    expect([input[0], input[plane], input[2 * plane]]).toEqual([-0.5, 0, 127 / 256]);
    expect([input[512], input[plane + 512], input[2 * plane + 512]]).toEqual([126 / 256, -0.25, 0]);
  });

  it('mengembalikan mask ke ukuran foto dan hanya mengganti alfa', () => {
    const image = { width: 1, height: 2, data: new Uint8ClampedArray([1, 2, 3, 4, 5, 6, 7, 8]) } as ImageData;
    const prediction = new Float32Array(ISNET_SIZE ** 2);
    prediction[0] = 0.5;
    prediction[prediction.length / 2] = 1;
    applyIsnetMask(image, prediction);
    expect(Array.from(image.data)).toEqual([1, 2, 3, 127, 5, 6, 7, 255]);
  });
});
