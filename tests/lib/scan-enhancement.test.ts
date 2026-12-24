import { describe, expect, it } from 'vitest';
import { enhanceScanPixels } from '../../src/lib/scan-enhancement';

function documentImage(width: number, height: number, color: (x: number, y: number) => [number, number, number]): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) data.set([...color(x, y), 255], (y * width + x) * 4);
  }
  return { data, width, height, colorSpace: 'srgb' };
}

const pixel = (image: ImageData, x: number, y: number) => {
  const offset = (y * image.width + x) * 4;
  return [...image.data.subarray(offset, offset + 4)];
};

describe('clean document', () => {
  it('evens out a dark-to-light paper gradient and keeps ink and a colored stamp', () => {
    const image = documentImage(320, 220, (x, y) => {
      const shade = 0.51 + x / 650;
      if (x > 35 && x < 285 && y > 100 && y < 104) return [45 * shade, 43 * shade, 48 * shade];
      if (x > 90 && x < 96 && y > 145 && y < 168) return [187 * shade, 33 * shade, 60 * shade];
      return [247 * shade, 247 * shade, 247 * shade];
    });
    enhanceScanPixels(image, 'clean');

    const shadow = pixel(image, 63, 80)[0];
    const light = pixel(image, 260, 80)[0];
    expect(shadow).toBeGreaterThan(235);
    expect(Math.abs(shadow - light)).toBeLessThan(9);
    expect(pixel(image, 63, 102)[0]).toBeLessThan(60);
    expect(pixel(image, 260, 102)[0]).toBeLessThan(60);
    const [r, g, b] = pixel(image, 93, 155);
    expect(r - g).toBeGreaterThan(90);
    expect(r - b).toBeGreaterThan(70);
  });

  it('preserves fine colored strokes and separates nearby bright values in a shadow', () => {
    const image = documentImage(170, 120, (x, y) => {
      if (y === 45 && x > 28 && x < 120) return [220, 108, 124];
      if (y === 47 && x > 28 && x < 120) return [239, 108, 124];
      return [155, 155, 155];
    });
    enhanceScanPixels(image, 'clean');
    const [r, g, b] = pixel(image, 60, 45);
    const [lighter] = pixel(image, 60, 47);
    expect(r - g).toBe(112);
    expect(b - g).toBe(16);
    expect(lighter - r).toBeGreaterThan(10);
    expect(lighter).toBeLessThan(255);
  });
});

describe('adaptive black and white', () => {
  it('makes locally faint strokes readable on both lit and shaded paper', () => {
    const image = documentImage(320, 220, (x, y) => {
      const shade = 0.5 + x / 650;
      const stroke = x > 30 && x < 285 && y === 109;
      const level = (stroke ? 232 : 245) * shade;
      return [level, level, level];
    });
    enhanceScanPixels(image, 'adaptive');

    expect(pixel(image, 75, 109)).toEqual([0, 0, 0, 255]);
    expect(pixel(image, 245, 109)).toEqual([0, 0, 0, 255]);
    expect(pixel(image, 75, 103)).toEqual([255, 255, 255, 255]);
    expect(pixel(image, 245, 103)).toEqual([255, 255, 255, 255]);
    expect(image.data.every((value) => value === 0 || value === 255)).toBe(true);
  });

  it('keeps solid shadows from becoming false marks on blank gradient paper', () => {
    const image = documentImage(96, 53, (x, y) => {
      const paper = 125 + x * 0.7 + y * 0.5;
      return [paper, paper, paper];
    });
    enhanceScanPixels(image, 'adaptive');
    expect(image.data.every((value) => value === 255)).toBe(true);
  });

  it('handles images smaller than the threshold window', () => {
    const image = documentImage(1, 2, (_, y) => y ? [237, 237, 237] : [8, 8, 8]);
    enhanceScanPixels(image, 'adaptive');
    expect([...image.data]).toEqual([0, 0, 0, 255, 255, 255, 255, 255]);
  });
});

describe('high contrast', () => {
  it('retains distinct dark and light shades instead of clipping them', () => {
    const tones = [12, 24, 234, 245];
    const image = documentImage(tones.length, 1, (x) => [tones[x], tones[x], tones[x]]);
    enhanceScanPixels(image, 'contrast');
    const adjusted = tones.map((_, x) => pixel(image, x, 0)[0]);
    expect(adjusted[0]).toBeGreaterThan(0);
    expect(adjusted[0]).toBeLessThan(adjusted[1]);
    expect(adjusted[2]).toBeLessThan(adjusted[3]);
    expect(adjusted[3]).toBeLessThan(255);
  });
});
