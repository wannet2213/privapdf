import { WorkerBrowserConverter, createWasmPaths } from '@matbee/libreoffice-converter/browser';
import { tr } from '../lib/i18n';

type LoadProgress = { phase: string; percent: number; message: string; bytesLoaded?: number; bytesTotal?: number };
type Progress = (percent: number, status: string, converting: boolean) => void;
let converterPromise: Promise<WorkerBrowserConverter> | undefined;
// Handler progres disimpan di modul, bukan ditangkap sekali saat pembuatan:
// pramuat() membuat konverter tanpa handler, dan convert() sesudahnya harus
// tetap bisa melaporkan progres.
let progressHandler: Progress | undefined;

const PHASE_LABEL: Record<string, string> = {
  'download-wasm': tr('Mengunduh mesin konversi (WASM)', 'Downloading the conversion engine (WASM)'),
  'download-data': tr('Mengunduh file pendukung LibreOffice', 'Downloading LibreOffice support files'),
  compile: tr('Menyiapkan kode WASM', 'Compiling WebAssembly'),
  filesystem: tr('Menyiapkan ruang kerja sementara', 'Preparing the temporary workspace'),
  'lok-init': tr('Menyiapkan LibreOffice', 'Preparing LibreOffice'),
  loading: tr('Memuat LibreOffice', 'Loading LibreOffice'),
  initializing: tr('Menyiapkan konversi', 'Preparing the conversion'),
  converting: tr('Mengonversi dokumen', 'Converting the document'),
  complete: tr('Menyiapkan PDF', 'Finishing the PDF'),
};

/** Fase pustaka → kalimat aktivitas yang ditampilkan pengguna. */
export function officeStatus(info: LoadProgress): string {
  const label = PHASE_LABEL[info.phase];
  if (!label) return info.message;
  if ((info.phase === 'download-wasm' || info.phase === 'download-data') && info.bytesTotal) {
    const mb = (n: number) => (n / 1048576).toFixed(1);
    return `${label}… ${mb(info.bytesLoaded ?? 0)} / ${mb(info.bytesTotal)} MB`;
  }
  return `${label}… ${Math.round(info.percent)}%`;
}

function getConverter(onProgress?: Progress) {
  if (onProgress) progressHandler = onProgress;
  if (!converterPromise) {
    let ready = false;
    converterPromise = Promise.resolve(new WorkerBrowserConverter({
      ...createWasmPaths('/wasm/office/'),
      // Muat ulang hanya loader yang berubah, tanpa mengunduh ulang WASM dan data.
      sofficeJs: '/wasm/office/soffice.js?v=2',
      browserWorkerJs: '/wasm/office/browser.worker.js',
      onProgress: (info) => {
        // WorkerBrowserConverter juga memberi label "converting" pada progres
        // unduhan. Persentase itu belum menunjukkan proses buka/simpan dokumen.
        const phase = !ready && (info.phase === 'converting' || info.phase === 'complete') ? 'initializing' : info.phase;
        progressHandler?.(info.percent, officeStatus({ ...info, phase }), phase === 'converting');
      },
    })).then(async (instance) => {
      await instance.initialize();
      ready = true;
      return instance;
    }).catch((error) => {
      converterPromise = undefined;
      throw error;
    });
  }
  return converterPromise;
}

/**
 * Mulai memuat aset WASM (~237 MB) sebelum pengguna menekan tombol konversi.
 * Unduhan lewat tunnel makan ~2 menit; memulainya saat file dipilih berarti
 * waktu itu terpakai sambil pengguna meninjau berkas. Kegagalan diabaikan —
 * pramuat tidak boleh memunculkan galat sebelum ada aksi pengguna; percobaan
 * sungguhan terjadi lagi di officeToPdf().
 */
export function preloadOfficeConverter() {
  if (converterPromise) return;
  // Jangan mulai mengunduh 237 MB di konteks yang pasti gagal — officeToPdf
  // nanti menolak dengan pesan yang jelas (lihat officeToPdf).
  if (typeof crossOriginIsolated !== 'boolean' || !crossOriginIsolated || typeof SharedArrayBuffer === 'undefined') return;
  void getConverter().catch(() => undefined);
}

export async function officeToPdf(input: ArrayBuffer, filename: string, onProgress?: Progress) {
  // Tanpa SharedArrayBuffer, pthread_create LibreOffice WASM gagal diam-diam
  // dan inisialisasi menggantung tanpa pesan (pernah tampak "macet di 55%").
  // Konteks tanpa isolasi: webview/pratinjau tersemat, atau situs tanpa COOP/COEP.
  if (typeof crossOriginIsolated !== 'boolean' || !crossOriginIsolated || typeof SharedArrayBuffer === 'undefined') {
    throw new Error(tr('LibreOffice memerlukan SharedArrayBuffer, tetapi browser memblokirnya (crossOriginIsolated=false). Buka PrivaPDF langsung di browser melalui HTTPS atau localhost. Hindari pratinjau di dalam aplikasi lain.', 'LibreOffice needs SharedArrayBuffer, which your browser has blocked (crossOriginIsolated=false). Open PrivaPDF directly in a browser over HTTPS or localhost. Embedded previews don\'t support this feature.'));
  }
  if (/\.csv$/i.test(filename)) {
    const { csvToHtml } = await import('./csv-table');
    input = csvToHtml(input).buffer;
    filename = filename.replace(/\.csv$/i, '.html');
  }
  const converter = await getConverter(onProgress);
  const result = await converter.convert(input, { outputFormat: 'pdf' }, filename);
  return { data: result.data.buffer.slice(result.data.byteOffset, result.data.byteOffset + result.data.byteLength), filename: result.filename, mimeType: result.mimeType };
}

export async function destroyOfficeConverter() {
  if (converterPromise) {
    const converter = await converterPromise.catch(() => undefined);
    await converter?.destroy();
    converterPromise = undefined;
  }
}

export function officeCapability() { const isolated = typeof crossOriginIsolated === 'boolean' && crossOriginIsolated; const wasm = typeof WebAssembly !== 'undefined'; const worker = typeof Worker !== 'undefined'; return { available: isolated && wasm && worker, reason: isolated && wasm && worker ? tr('LibreOffice WASM siap dimuat.', 'LibreOffice WASM is ready to load.') : tr('Fitur ini memerlukan COOP/COEP, WebAssembly, dan Web Worker.', 'This feature requires COOP/COEP, WebAssembly, and Web Workers.') }; }
