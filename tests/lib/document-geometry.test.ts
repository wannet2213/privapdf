import { describe, expect, it } from 'vitest';
import {
  detectDocumentQuad, documentProjection, isDocumentQuad, warpDocument, type DocumentQuad,
} from '../../src/lib/document-geometry';

const page: DocumentQuad = [
  { x: 0.18, y: 0.12 }, { x: 0.8, y: 0.2 }, { x: 0.71, y: 0.88 }, { x: 0.24, y: 0.82 },
];

function image(width: number, height: number, color: (x: number, y: number) => [number, number, number]): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      data.set([...color(x, y), 255], (y * width + x) * 4);
    }
  }
  return { data, width, height, colorSpace: 'srgb' };
}

function photo(quad: DocumentQuad, paper: number, background: number): ImageData {
  const width = 240;
  const height = 280;
  return image(width, height, (column, row) => {
    const x = column / (width - 1);
    const y = row / (height - 1);
    const inside = quad.every((a, i) => {
      const b = quad[(i + 1) % 4];
      return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) >= 0;
    });
    const texture = ((column * 3 + row * 7) % 19) - 9;
    const textLine = x > 0.3 && x < 0.62 && y > 0.32 && y < 0.7 && row % 17 < 3;
    const level = (inside ? (textLine ? 255 - paper : paper) - 38 * x : background + 24 * y) + texture;
    return [level, level, level];
  });
}

describe('document edge detection', () => {
  it.each([[232, 55], [54, 225]])('finds all corners of a skewed page (%s on %s)', (paper, background) => {
    const { data, width, height } = photo(page, paper, background);
    const detected = detectDocumentQuad(data, width, height);
    expect(detected).not.toBeNull();
    for (let i = 0; i < 4; i++) {
      expect(Math.hypot(detected![i].x - page[i].x, detected![i].y - page[i].y)).toBeLessThan(0.025);
    }
  });

  it('leaves a clipped document and a low-contrast image at their original bounds', () => {
    const clipped: DocumentQuad = [{ x: -0.07, y: 0.12 }, page[1], page[2], { x: -0.1, y: 0.82 }];
    const samples = [
      photo(clipped, 230, 40),
      image(160, 200, (x) => [120 + x / 40, 120 + x / 40, 120 + x / 40]),
      image(180, 180, (x, y) => {
        const shade = Math.hypot(x - 90, y - 90) < 65 ? 240 : 40;
        return [shade, shade, shade];
      }),
    ];
    for (const { data, width, height } of samples) expect(detectDocumentQuad(data, width, height)).toBeNull();
  });
});

describe('document perspective correction', () => {
  it('validates corner order and rejects collapsed outlines', () => {
    expect(isDocumentQuad(page)).toBe(true);
    expect(isDocumentQuad([page[0], page[2], page[1], page[3]])).toBe(false);
    expect(isDocumentQuad([page[0], page[0], page[2], page[3]])).toBe(false);
  });

  it('maps the corners of a rectangle to the original document corners', () => {
    const p = documentProjection(page);
    const square = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const [i, [u, v]] of square.entries()) {
      const w = 1 + u * p.g + v * p.h;
      expect((p.x0 + p.xU * u + p.xV * v) / w).toBeCloseTo(page[i].x, 8);
      expect((p.y0 + p.yU * u + p.yV * v) / w).toBeCloseTo(page[i].y, 8);
    }
  });

  it('samples a trapezoid projectively and interpolates source pixels', () => {
    const source = image(101, 101, (x, y) => [x * 2, y * 2, 50]);
    const target = image(3, 3, () => [0, 0, 0]);
    const trapezoid: DocumentQuad = [
      { x: 0.3, y: 0.2 }, { x: 0.7, y: 0.2 }, { x: 0.9, y: 0.8 }, { x: 0.1, y: 0.8 },
    ];
    warpDocument(source, target, trapezoid);
    expect([...target.data.slice(16, 20)]).toEqual([100, 80, 50, 255]);
  });

  it('produces the same coordinates when warping an image in row bands', () => {
    const source = image(48, 64, (x, y) => [x * 4, y * 3, 50]);
    const full = image(12, 15, () => [0, 0, 0]);
    warpDocument(source, full, page);

    const bands = [0, 5, 10].flatMap((start) => {
      const band = image(12, 5, () => [0, 0, 0]);
      warpDocument(source, band, page, start, full.height);
      return [...band.data];
    });
    expect(bands).toEqual([...full.data]);
  });
});
