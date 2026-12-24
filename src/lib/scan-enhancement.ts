export type ScanFilter = 'color' | 'gray' | 'contrast' | 'clean' | 'adaptive';

const luminance = (data: Uint8ClampedArray, i: number) =>
  data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;

function extrema(
  input: Float32Array, width: number, height: number, axis: 'x' | 'y', pick: typeof Math.max,
) {
  const output = new Float32Array(input.length);
  const radius = 3;
  const horizontal = axis === 'x';
  const limit = horizontal ? width : height;
  const stride = horizontal ? 1 : width;
  const lines = horizontal ? height : width;
  for (let line = 0; line < lines; line++) {
    const offset = horizontal ? line * width : line;
    for (let i = 0; i < limit; i++) {
      let value = input[offset + i * stride];
      const start = Math.max(0, i - radius);
      const end = Math.min(limit - 1, i + radius);
      for (let j = start; j <= end; j++) value = pick(value, input[offset + j * stride]);
      output[offset + i * stride] = value;
    }
  }
  return output;
}

function paperBackground({ data, width, height }: ImageData) {
  const cell = Math.max(Math.ceil(Math.max(width, height) / 240), Math.round(Math.min(width, height) / 120), 1);
  const columns = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const samples = new Float32Array(rows * columns);
  for (let row = 0; row < rows; row++) {
    const y1 = Math.min(height, (row + 1) * cell);
    for (let column = 0; column < columns; column++) {
      const x1 = Math.min(width, (column + 1) * cell);
      let sum = 0;
      for (let y = row * cell; y < y1; y++) {
        for (let x = column * cell; x < x1; x++) sum += luminance(data, (y * width + x) * 4);
      }
      samples[row * columns + column] = sum / ((y1 - row * cell) * (x1 - column * cell));
    }
  }
  // Closing fills dark strokes in the coarse background map while retaining broad shadow gradients.
  const maxAcross = extrema(samples, columns, rows, 'x', Math.max);
  const dilated = extrema(maxAcross, columns, rows, 'y', Math.max);
  const minAcross = extrema(dilated, columns, rows, 'x', Math.min);
  const levels = extrema(minAcross, columns, rows, 'y', Math.min);
  const column = new Uint16Array(width);
  const fraction = new Float32Array(width);
  for (let x = 0; x < width; x++) {
    const sx = Math.max(0, Math.min(columns - 1, (x + 0.5) / cell - 0.5));
    column[x] = Math.floor(sx);
    fraction[x] = sx - column[x];
  }
  return (y: number) => {
    const sy = Math.max(0, Math.min(rows - 1, (y + 0.5) / cell - 0.5));
    const top = Math.floor(sy);
    const bottom = Math.min(top + 1, rows - 1);
    return (x: number) => {
      const left = column[x];
      const right = Math.min(left + 1, columns - 1);
      const fx = fraction[x];
      const a = levels[top * columns + left] * (1 - fx) + levels[top * columns + right] * fx;
      const b = levels[bottom * columns + left] * (1 - fx) + levels[bottom * columns + right] * fx;
      return a + (b - a) * (sy - top);
    };
  };
}

function flattenLighting(image: ImageData) {
  const { data, width, height } = image;
  const background = paperBackground(image);
  for (let y = 0; y < height; y++) {
    const paperAt = background(y);
    for (let x = 0; x < width; x++) {
      // Limit the lift in nearly black regions and leave already bright paper alone.
      const paper = Math.max(118, paperAt(x));
      if (paper >= 244) continue;
      const i = (y * width + x) * 4;
      const gray = luminance(data, i);
      const high = Math.max(data[i], data[i + 1], data[i + 2]);
      const chroma = high - Math.min(data[i], data[i + 1], data[i + 2]);
      const strength = 1 - Math.min(0.85, chroma / 115);
      const weight = gray <= paper ? (gray / paper) ** 2 : (255 - gray) / (255 - paper);
      // A common offset preserves channel differences. Roll it off before highlights clip.
      const lift = Math.min((244 - paper) * weight * strength, (255 - high) * 0.96);
      data[i] += lift;
      data[i + 1] += lift;
      data[i + 2] += lift;
    }
  }
}

function adaptiveBlackWhite(image: ImageData) {
  const { data, width, height } = image;
  const values = new Uint8Array(width * height);
  const background = paperBackground(image);
  const radius = Math.max(2, Math.round(Math.min(width, height) * 0.035));
  const sums = new Uint32Array(width);
  // Work from the source luminance. The color cleanup curve would lift faint ink before thresholding.
  for (let y = 0; y < height; y++) {
    const paperAt = background(y);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      values[i] = Math.min(255, Math.round(235 * luminance(data, i * 4) / Math.max(85, paperAt(x))));
    }
  }
  for (let row = 0; row <= Math.min(radius, height - 1); row++) {
    for (let x = 0; x < width; x++) sums[x] += values[row * width + x];
  }

  // Sliding sums compute a local threshold in linear time using a single luma plane.
  for (let y = 0; y < height; y++) {
    const countY = Math.min(height - 1, y + radius) - Math.max(0, y - radius) + 1;
    let sum = 0;
    for (let x = 0; x <= Math.min(radius, width - 1); x++) sum += sums[x];
    for (let x = 0; x < width; x++) {
      const countX = Math.min(width - 1, x + radius) - Math.max(0, x - radius) + 1;
      const localMean = sum / (countX * countY);
      const threshold = Math.max(80, localMean - Math.max(8, localMean * 0.045));
      const offset = y * width + x;
      const value = values[offset] <= threshold ? 0 : 255;
      data[offset * 4] = data[offset * 4 + 1] = data[offset * 4 + 2] = value;

      if (x >= radius) sum -= sums[x - radius];
      if (x + radius + 1 < width) sum += sums[x + radius + 1];
    }

    const leaving = y - radius;
    const entering = y + radius + 1;
    for (let x = 0; x < width; x++) {
      if (leaving >= 0) sums[x] -= values[leaving * width + x];
      if (entering < height) sums[x] += values[entering * width + x];
    }
  }
}

export function enhanceScanPixels(image: ImageData, filter: Exclude<ScanFilter, 'color'>): void {
  if (filter === 'clean') {
    flattenLighting(image);
    return;
  }
  if (filter === 'adaptive') {
    adaptiveBlackWhite(image);
    return;
  }

  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const gray = luminance(data, i);
    const tone = gray / 255;
    // A monotonic curve adds contrast in the middle without clipping the light or dark end.
    const value = filter === 'contrast' ? gray + 0.65 * gray * (1 - tone) * (2 * tone - 1) : gray;
    data[i] = data[i + 1] = data[i + 2] = value;
  }
}
