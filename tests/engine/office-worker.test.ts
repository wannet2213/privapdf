import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { preloadOfficeWorker, runJob } from '../../src/engine/engine-client';
import type { JobRequest } from '../../src/engine/types';
import { officeToPdf } from '../../src/engines/office-native';

vi.mock('@matbee/libreoffice-converter/browser', () => ({
  createWasmPaths: () => ({}),
  WorkerBrowserConverter: class {
    constructor(private options: { onProgress: (info: { phase: string; percent: number }) => void }) {}
    async initialize() {
      this.options.onProgress({ phase: 'converting', percent: 70 });
    }
    async convert() {
      this.options.onProgress({ phase: 'converting', percent: 70 });
      return { data: new Uint8Array(4), filename: 'hasil.pdf', mimeType: 'application/pdf' };
    }
  },
}));

const created: TestWorker[] = [];
class TestWorker {
  constructor() { created.push(this); }
  postMessage = vi.fn();
  terminate = vi.fn();
  onerror?: () => void;
  onmessage?: (event: MessageEvent) => void;
  progress(progress: number, phase = 'process') {
    this.onmessage?.(new MessageEvent('message', { data: { jobId: 'test', type: 'progress', phase, progress } }));
  }
  complete() {
    this.onmessage?.(new MessageEvent('message', { data: { jobId: 'test', type: 'result', outputs: [] } }));
  }
}

function convert(operation: JobRequest['operation'] = 'office-to-pdf') {
  return runJob({ jobId: 'test', operation, inputs: [new ArrayBuffer(4)] }, vi.fn());
}

describe('worker Office', () => {
  beforeEach(() => {
    vi.stubGlobal('Worker', TestWorker);
    vi.stubGlobal('crossOriginIsolated', true);
    created.length = 0;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('memakai satu worker sejak file dipilih sampai konversi selesai', async () => {
    const discard = preloadOfficeWorker();
    preloadOfficeWorker();
    expect(created).toHaveLength(1);
    expect(created[0].postMessage).toHaveBeenCalledWith({ type: 'preload-office' });
    const result = convert();
    discard?.();
    expect(created).toHaveLength(1);
    expect(created[0].postMessage).toHaveBeenCalledTimes(2);
    expect(created[0].terminate).not.toHaveBeenCalled();
    created[0].complete();
    await result;
    expect(created[0].terminate).toHaveBeenCalledOnce();
  });

  it('melepas worker yang belum dipakai dan tidak mengganggu alat PDF lain', async () => {
    const discard = preloadOfficeWorker();
    const result = convert('merge');
    expect(created).toHaveLength(2);
    discard?.();
    expect(created[0].terminate).toHaveBeenCalledOnce();
    created[1].complete();
    await result;
  });

  it('memulai worker baru jika pramuat gagal', async () => {
    preloadOfficeWorker();
    created[0].onerror?.();
    expect(created[0].terminate).toHaveBeenCalledOnce();
    const result = convert();
    created[1].complete();
    await result;
  });

  it('melewati pramuat jika browser tidak mendukung isolasi', () => {
    vi.stubGlobal('crossOriginIsolated', false);
    expect(preloadOfficeWorker()).toBeUndefined();
    expect(created).toHaveLength(0);
  });

  it('membedakan progres 70% saat inisialisasi dan saat menyimpan PDF', async () => {
    const progress = vi.fn();
    await officeToPdf(new ArrayBuffer(4), 'tes.docx', progress);
    expect(progress).toHaveBeenNthCalledWith(1, 70, expect.stringContaining('Menyiapkan'), false);
    expect(progress).toHaveBeenNthCalledWith(2, 70, expect.stringContaining('Mengonversi'), true);
  });

  it.each([0.3, 0.7])('mengulang satu kali dari file asli saat macet di %s', async progress => {
    vi.useFakeTimers();
    const onEvent = vi.fn();
    const source = new Uint8Array([3, 1, 4]);
    const result = runJob({ jobId: 'test', operation: 'office-to-pdf', inputs: [source.buffer] }, onEvent);
    const first = created[0];
    const copy = first.postMessage.mock.calls[0][0].inputs[0];
    new Uint8Array(copy).fill(0);
    first.progress(progress);
    await vi.advanceTimersByTimeAsync(21_000);
    expect(first.terminate).toHaveBeenCalledOnce();
    expect(created).toHaveLength(2);
    expect(onEvent.mock.lastCall?.[0].status).toMatch(/otomatis/);
    const retry = created[1];
    expect(new Uint8Array(retry.postMessage.mock.calls[0][0].inputs[0])).toEqual(new Uint8Array([3, 1, 4]));
    retry.progress(progress);
    await vi.advanceTimersByTimeAsync(21_000);
    expect(created).toHaveLength(2);
    retry.complete();
    await result;
    expect(vi.getTimerCount()).toBe(0);
  });

  it('tidak mengulang saat mengunduh WASM atau setelah proses berlanjut', async () => {
    vi.useFakeTimers();
    const result = convert();
    created[0].progress(0.3, 'load engine');
    await vi.advanceTimersByTimeAsync(60_000);
    created[0].progress(0.7);
    created[0].progress(0.9);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(created).toHaveLength(1);
    created[0].complete();
    await result;
  });
});
