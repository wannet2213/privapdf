import type { JobRequest, JobEvent } from './types';
import { lang, tr } from '../lib/i18n';
// Aset Office 237 MB (soffice.wasm 141 MB + soffice.data 95 MB) diunduh dari
// origin: pada koneksi lambat unduhannya saja ~2 menit. Batas 2 menit akan
// memutus pekerjaan yang sebenarnya sedang berjalan. Disamakan dengan batas
// inisialisasi WASM di browser.worker.js (10 menit, lihat scripts/copy-office-wasm.mjs).
const JOB_TIMEOUT=600_000;

function createWorker() {
  return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: lang });
}

// Pramuat dan konversi harus memakai worker yang sama. Setiap worker punya
// memori WASM dan kumpulan thread LibreOffice sendiri.
let preparedOffice: Worker | undefined;

export function preloadOfficeWorker() {
  if (!globalThis.crossOriginIsolated || typeof SharedArrayBuffer === 'undefined' || preparedOffice) return;
  let worker: Worker;
  try {
    worker = createWorker();
  } catch {
    // Pramuat bersifat opsional. Laporkan kesalahan lewat konversi saat diminta.
    return;
  }
  preparedOffice = worker;
  const discard = () => {
    if (preparedOffice !== worker) return;
    preparedOffice = undefined;
    worker.terminate();
  };
  worker.onerror = discard;
  worker.postMessage({ type: 'preload-office' });
  return discard;
}

const officeStalled = new Error('office-stalled');

export async function runJob(request: JobRequest, onEvent: (event: JobEvent) => void) {
  const office = request.operation === 'office-to-pdf';
  const worker = office && preparedOffice ? preparedOffice : createWorker();
  if (office) preparedOffice = undefined;
  const deadline = Date.now() + JOB_TIMEOUT;
  try {
    return await runAttempt(worker, request, onEvent, deadline, office);
  } catch (error) {
    if (error !== officeStalled) throw error;
    // Coba sekali lagi dengan salinan baru dari file asli dan tenggat yang sama.
    onEvent({
      jobId: request.jobId, type: 'progress', phase: 'load engine',
      status: tr('Konversi terhenti. Mencoba lagi secara otomatis…', 'Conversion stalled. Retrying automatically…'),
    });
    return runAttempt(createWorker(), request, onEvent, deadline, false);
  }
}

function runAttempt(
  worker: Worker, request: JobRequest, onEvent: (event: JobEvent) => void, deadline: number, canRetry: boolean,
) {
  return new Promise<ArrayBuffer[]>((resolve, reject) => {
    let settled = false;
    let stallTimer: ReturnType<typeof setTimeout> | undefined;
    const timer = setTimeout(() => finish(new Error(tr('Prosesnya terlalu lama. Coba lagi.', 'This took too long. Try again.'))), deadline - Date.now());
    function finish(error?: Error, outputs?: ArrayBuffer[]) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(stallTimer);
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      worker.terminate();
      if (error) reject(error);
      else resolve(outputs || []);
    }
    worker.onmessage = (event: MessageEvent<JobEvent>) => {
      const data = event.data;
      if (settled || !data || data.jobId !== request.jobId) return;
      clearTimeout(stallTimer);
      // LibreOffice melaporkan 30% saat membuka file dan 70% saat menyimpan.
      // Jangan ulangi unduhan WASM atau inisialisasi dengan persentase yang sama.
      if (canRetry && data.type === 'progress' && data.phase === 'process' && (data.progress === .3 || data.progress === .7)) {
        const sizeMiB = request.inputs[0].byteLength / 1024 ** 2;
        stallTimer = setTimeout(() => finish(officeStalled), 20_000 + sizeMiB * 2_000);
      }
      onEvent(data);
      if (data.type === 'result') finish(undefined, data.outputs);
      else if (data.type === 'error') finish(new Error(data.error || tr('File tidak bisa diproses.', 'We couldn’t process the file.')));
    };
    worker.onerror = () => finish(new Error(tr('Pemrosesan tidak bisa dimulai. Muat ulang halaman dan coba lagi.', 'Processing couldn’t start. Reload the page and try again.')));
    worker.onmessageerror = () => finish(new Error(tr('Browser menerima hasil yang tidak bisa dibaca.', 'Your browser couldn’t read the result.')));
    try {
      const inputs = request.inputs.map(input => input.slice(0));
      worker.postMessage({ ...request, inputs }, inputs);
    } catch (error) {
      finish(error as Error);
    }
  });
}
