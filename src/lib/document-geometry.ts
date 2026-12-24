export type DocumentPoint = Readonly<{ x: number; y: number }>;
// Clockwise from the top-left corner, in coordinates normalized to the photo.
export type DocumentQuad = readonly [DocumentPoint, DocumentPoint, DocumentPoint, DocumentPoint];

export const initialDocumentQuad: DocumentQuad = [
  { x: 0.05, y: 0.05 }, { x: 0.95, y: 0.05 }, { x: 0.95, y: 0.95 }, { x: 0.05, y: 0.95 },
];

const turn = (a: DocumentPoint, b: DocumentPoint, c: DocumentPoint) =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

function area(points: readonly DocumentPoint[]) {
  return points.reduce((sum, a, i) => {
    const b = points[(i + 1) % points.length];
    return sum + a.x * b.y - a.y * b.x;
  }, 0) / 2;
}

export function isDocumentQuad(quad: DocumentQuad): boolean {
  return quad.every(({ x, y }) => x >= 0 && x <= 1 && y >= 0 && y <= 1)
    && area(quad) >= 0.02
    && quad.every((point, i) => turn(quad[(i + 3) % 4], point, quad[(i + 1) % 4]) > 0.0005);
}

function convexHull(points: DocumentPoint[]): DocumentPoint[] {
  const sorted = points.sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (ordered: DocumentPoint[]) => {
    const hull: DocumentPoint[] = [];
    for (const point of ordered) {
      while (hull.length > 1 && turn(hull[hull.length - 2], hull[hull.length - 1], point) <= 0) hull.pop();
      hull.push(point);
    }
    return hull.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

function fitCorners(hull: DocumentPoint[]): DocumentPoint[] {
  const corners = [...hull];
  while (corners.length > 4) {
    let smallest = Infinity;
    let index = 0;
    for (let i = 0; i < corners.length; i++) {
      const triangle = turn(corners[(i + corners.length - 1) % corners.length], corners[i], corners[(i + 1) % corners.length]);
      if (triangle < smallest) {
        smallest = triangle;
        index = i;
      }
    }
    corners.splice(index, 1);
  }
  return corners;
}

function otsuThreshold(histogram: Uint32Array, size: number) {
  const total = histogram.reduce((sum, count, i) => sum + count * i, 0);
  let left = 0;
  let leftSum = 0;
  let best = 0;
  let threshold = 0;
  for (let i = 0; i < histogram.length; i++) {
    left += histogram[i];
    leftSum += i * histogram[i];
    const right = size - left;
    if (!left || !right) continue;
    const leftMean = leftSum / left;
    const rightMean = (total - leftSum) / right;
    const variance = left * right * (leftMean - rightMean) ** 2;
    if (variance > best) {
      best = variance;
      threshold = Math.round((leftMean + rightMean) / 2);
    }
  }
  return threshold;
}

function boundaryConfidence(quad: DocumentQuad, gray: Uint8Array, width: number, height: number, bright: boolean) {
  const value = (x: number, y: number) =>
    gray[Math.min(height - 1, Math.max(0, Math.round(y))) * width + Math.min(width - 1, Math.max(0, Math.round(x)))];
  const offset = Math.max(2, Math.min(width, height) * 0.018);
  let supported = 0;
  for (let edge = 0; edge < 4; edge++) {
    const a = quad[edge];
    const b = quad[(edge + 1) % 4];
    const dx = (b.x - a.x) * (width - 1);
    const dy = (b.y - a.y) * (height - 1);
    const length = Math.hypot(dx, dy);
    const nx = -dy * offset / length;
    const ny = dx * offset / length;
    let hits = 0;
    for (let sample = 1; sample < 10; sample++) {
      const x = a.x * (width - 1) + dx * sample / 10;
      const y = a.y * (height - 1) + dy * sample / 10;
      const contrast = value(x + nx, y + ny) - value(x - nx, y - ny);
      if ((bright ? contrast : -contrast) >= 13) hits++;
    }
    if (hits < 5) return 0;
    supported += hits;
  }
  return supported / 36;
}

/** Look for a complete, contrasting quadrilateral in a downsampled photo. */
export function detectDocumentQuad(rgba: Uint8ClampedArray, width: number, height: number): DocumentQuad | null {
  if (width < 24 || height < 24) return null;
  const pixelCount = width * height;
  const gray = new Uint8Array(pixelCount);
  const histogram = new Uint32Array(256);
  for (let i = 0; i < pixelCount; i++) {
    const p = i * 4;
    const level = Math.round(0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2]);
    gray[i] = level;
    histogram[level]++;
  }

  const midpoint = otsuThreshold(histogram, pixelCount);
  const queue = new Int32Array(pixelCount);
  const visited = new Uint8Array(pixelCount);
  const minComponent = pixelCount * 0.09;
  let best: DocumentQuad | null = null;
  let bestScore = 0;

  // Testing both polarities also handles light tables and dark documents.
  for (const threshold of [midpoint, midpoint - 24, midpoint + 24]) {
    if (threshold <= 0 || threshold >= 255) continue;
    visited.fill(0);
    for (let start = 0; start < pixelCount; start++) {
      if (visited[start]) continue;
      const bright = gray[start] >= threshold;
      let tail = 1;
      queue[0] = start;
      visited[start] = 1;
      let touchesFrame = false;
      const enqueue = (neighbor: number) => {
        if (!visited[neighbor] && (gray[neighbor] >= threshold) === bright) {
          visited[neighbor] = 1;
          queue[tail++] = neighbor;
        }
      };
      for (let head = 0; head < tail; head++) {
        const i = queue[head];
        const x = i % width;
        if (x > 0) enqueue(i - 1);
        else touchesFrame = true;
        if (x < width - 1) enqueue(i + 1);
        else touchesFrame = true;
        if (i >= width) enqueue(i - width);
        else touchesFrame = true;
        if (i < pixelCount - width) enqueue(i + width);
        else touchesFrame = true;
      }
      if (touchesFrame || tail < minComponent) continue;

      // Row extrema retain all points needed for the convex hull.
      const left = new Int32Array(height).fill(width);
      const right = new Int32Array(height).fill(-1);
      for (let i = 0; i < tail; i++) {
        const x = queue[i] % width;
        const y = Math.floor(queue[i] / width);
        left[y] = Math.min(left[y], x);
        right[y] = Math.max(right[y], x);
      }
      const points: DocumentPoint[] = [];
      for (let y = 0; y < height; y++) {
        if (right[y] < 0) continue;
        points.push({ x: left[y] / (width - 1), y: y / (height - 1) });
        if (right[y] > left[y]) points.push({ x: right[y] / (width - 1), y: y / (height - 1) });
      }
      const hull = convexHull(points);
      const corners = fitCorners(hull);
      if (corners.length !== 4) continue;
      const first = corners.reduce((best, point, i) => point.x + point.y < corners[best].x + corners[best].y ? i : best, 0);
      const quad: DocumentQuad = [corners[first], corners[(first + 1) % 4], corners[(first + 2) % 4], corners[(first + 3) % 4]];
      const coverage = area(quad);
      if (!isDocumentQuad(quad) || coverage < 0.14 || coverage / area(hull) < 0.92 || tail / pixelCount < coverage * 0.63) continue;

      const confidence = boundaryConfidence(quad, gray, width, height, bright);
      const score = coverage * confidence;
      if (score > bestScore) {
        best = quad;
        bestScore = score;
      }
    }
  }

  return best;
}

/** Inverse map from a unit rectangle to the four source corners (homography). */
export function documentProjection([a, b, c, d]: DocumentQuad) {
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x;
  const dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  return {
    x0: a.x, xU: b.x * (1 + g) - a.x, xV: d.x * (1 + h) - a.x,
    y0: a.y, yU: b.y * (1 + g) - a.y, yV: d.y * (1 + h) - a.y,
    g, h,
  };
}

export function warpDocument(
  source: ImageData, target: ImageData, quad: DocumentQuad, startRow = 0, fullHeight = target.height,
): void {
  const { x0, xU, xV, y0, yU, yV, g, h } = documentProjection(quad);
  const lastX = source.width - 1;
  const lastY = source.height - 1;
  const input = source.data;
  const output = target.data;
  let i = 0;
  for (let row = 0; row < target.height; row++) {
    const v = (startRow + row + 0.5) / fullHeight;
    for (let column = 0; column < target.width; column++) {
      const u = (column + 0.5) / target.width;
      const w = 1 + g * u + h * v;
      const x = Math.min(lastX, Math.max(0, (x0 + xU * u + xV * v) * lastX / w));
      const y = Math.min(lastY, Math.max(0, (y0 + yU * u + yV * v) * lastY / w));
      const left = Math.floor(x), top = Math.floor(y);
      const right = Math.min(lastX, left + 1), bottom = Math.min(lastY, top + 1);
      const fx = x - left, fy = y - top;
      const tl = (top * source.width + left) * 4;
      const tr = (top * source.width + right) * 4;
      const bl = (bottom * source.width + left) * 4;
      const br = (bottom * source.width + right) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const upper = input[tl + channel] * (1 - fx) + input[tr + channel] * fx;
        const lower = input[bl + channel] * (1 - fx) + input[br + channel] * fx;
        output[i + channel] = upper * (1 - fy) + lower * fy;
      }
      output[i + 3] = 255;
      i += 4;
    }
  }
}
