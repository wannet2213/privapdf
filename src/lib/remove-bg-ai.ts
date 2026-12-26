/**
 * Klien tool "Hapus latar" mode ORT bawaan: u2netp (±4 MB, Apache-2.0)
 * di dedicated worker. Untuk kualitas lebih baik gunakan jalur imgly
 * (remove-bg-imgly.ts).
 */

import { lang, tr } from './i18n';

const TIMEOUT_MS = 10 * 60_000;

export type BgModelQuality = 'cepat' | 'imgly-fp16' | 'imgly-quint8' | 'imgly-fp32';

/** Hapus latar dengan u2netp. Buffer input tidak diubah (disalin internal). */
export async function removeBackgroundAI(
  input: ArrayBuffer,
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const copy = input.slice(0);
  return new Promise<Blob>((resolve, reject) => {
    // new URL() wajib inline di dalam new Worker(): kalau disimpan ke variabel
    // dulu, Vite memperlakukannya sebagai aset statis — .ts mentah ikut tersalin
    // ke dist dan worker gagal dimuat di build produksi.
    const worker = new Worker(new URL('../workers/bg-removal.worker.ts', import.meta.url), { type: 'module', name: lang });
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new Error(tr('Proses dihentikan karena sudah berjalan lebih dari 10 menit.', 'Processing stopped after 10 minutes.')));
    }, TIMEOUT_MS);
    const fail = (message: string) => {
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(message));
    };
    worker.onmessage = (e: MessageEvent) => {
      const m = e.data as { type: string; message?: string; error?: string; blob?: Blob };
      if (m.type === 'status') onStatus?.(m.message || tr('Memproses…', 'Processing…'));
      else if (m.type === 'result' && m.blob) {
        clearTimeout(timer);
        worker.terminate();
        resolve(m.blob);
      } else if (m.type === 'error') {
        fail(m.error || tr('Latar foto tidak bisa dihapus.', 'We couldn\'t remove the background.'));
      }
    };
    worker.onerror = () => fail(tr('AI tidak bisa dimuat. Fitur ini mungkin belum tersedia di situs ini.', 'We couldn\'t load the AI model. This site may not have it installed yet.'));
    worker.postMessage({ type: 'convert', data: copy, model: 'u2netp.onnx' }, [copy]);
  });
}
