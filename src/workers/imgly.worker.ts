/** ISNet dari IMG.LY, dijalankan di worker dengan aset lokal dari setup:imgly. */
import * as ort from 'onnxruntime-web';
import { tr } from '../lib/i18n';
import { applyIsnetMask, isnetInput, ISNET_SIZE } from '../lib/isnet';
import type { ImglyModel } from '../lib/remove-bg-imgly';

// Samakan jumlah thread dengan IMG.LY saat SharedArrayBuffer tersedia.
ort.env.wasm.numThreads = self.crossOriginIsolated ? navigator.hardwareConcurrency || 4 : 1;
ort.env.wasm.proxy = false;

type Manifest = Record<string, {
  size: number;
  chunks: { name: string; offsets: [number, number] }[];
}>;

function post(msg: unknown) {
  self.postMessage(msg);
}

async function loadAsset(manifest: Manifest, key: string, type: string) {
  const entry = manifest[key];
  const missing = new Error(`Resource ${key} not found.`);
  if (!entry?.chunks?.length) throw missing;
  let received = 0;
  const chunks = await Promise.all(entry.chunks.map(async ({ name, offsets }) => {
    if (!/^[0-9a-f]{64}$/.test(name)) throw missing;
    // Nama file adalah hash SHA-256 yang sudah diperiksa saat setup:imgly.
    const digest = btoa(String.fromCharCode(...name.match(/../g)!.map(byte => parseInt(byte, 16))));
    // Saat hash tidak cocok, fetch menolak respons sebelum status HTTP bisa dibaca.
    const response = await fetch(`/imgly/${name}`, {
      mode: 'same-origin', integrity: `sha256-${digest}`,
    }).catch(() => null);
    if (!response?.ok) throw missing;
    const chunk = await response.blob();
    if (chunk.size !== offsets[1] - offsets[0]) throw missing;
    received += chunk.size;
    const pct = Math.round(100 * received / entry.size);
    post({ type: 'status', message: `${tr('Mengunduh', 'Downloading')} ${key.split('/').pop()}… ${pct}%` });
    return chunk;
  }));
  if (received !== entry.size) throw missing;
  return new Blob(chunks, { type });
}

async function createSession(model: ImglyModel) {
  const response = await fetch('/imgly/resources.json', { mode: 'same-origin' }).catch(() => null);
  const manifest: Manifest | null = response?.ok ? await response.json().catch(() => null) : null;
  if (!manifest) throw new Error('Resource metadata not found.');
  const runtime = '/onnxruntime-web/ort-wasm-simd-threaded';
  const weights = await loadAsset(manifest, `/models/${model}`, 'application/octet-stream');
  const wasm = await loadAsset(manifest, runtime + '.wasm', 'application/wasm');
  const loader = await loadAsset(manifest, runtime + '.mjs', 'text/javascript');
  const paths = { wasm: URL.createObjectURL(wasm), mjs: URL.createObjectURL(loader) };
  ort.env.wasm.wasmPaths = paths;
  try {
    return await ort.InferenceSession.create(await weights.arrayBuffer(), {
      executionProviders: ['wasm'], graphOptimizationLevel: 'all',
      executionMode: 'parallel', enableCpuMemArena: true,
    });
  } finally {
    URL.revokeObjectURL(paths.wasm);
    URL.revokeObjectURL(paths.mjs);
  }
}

async function removeBackground(data: ArrayBuffer, model: ImglyModel) {
  const session = await createSession(model);
  try {
    post({ type: 'status', message: tr('Memisahkan objek dari latar…', 'Separating the subject from the background…') });
    const bitmap = await createImageBitmap(new Blob([data]));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const input = new ort.Tensor('float32', isnetInput(image), [1, 3, ISNET_SIZE, ISNET_SIZE]);
    const { output } = await session.run({ input });
    applyIsnetMask(image, output.data as Float32Array);
    ctx.putImageData(image, 0, 0);
    return await canvas.convertToBlob({ type: 'image/png', quality: 1 });
  } finally {
    await session.release();
  }
}

self.onmessage = async (e: MessageEvent) => {
  const msg = e.data as { type?: string; data?: ArrayBuffer; model?: string } | undefined;
  if (!msg || msg.type !== 'convert' || !msg.data) return;
  const model = msg.model === 'isnet' || msg.model === 'isnet_quint8' ? msg.model : 'isnet_fp16';
  try {
    const blob = await removeBackground(msg.data, model);
    post({ type: 'result', blob });
  } catch (err) {
    post({ type: 'error', error: String((err as Error)?.message ?? err) });
  }
};
