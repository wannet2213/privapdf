import { TextEditor } from '../components/TextEditor';
import { ReviewPanel } from '../components/ReviewPanel';
import { SignaturePanel } from '../components/SignaturePanel';
import { BookmarkPanel } from '../components/BookmarkPanel';
import { RasterPanel } from '../components/RasterPanel';
import { imagePdf, type RasterMode } from '../lib/image-pdf';
import type { TextFormat } from '../lib/text-export';
import { ComparePanel } from '../components/ComparePanel';
import { InspectPanel } from '../components/InspectPanel';
import { PageToolsPanel } from '../components/PageToolsPanel';
import { extractImages } from '../lib/embedded-images';
import { useParams, Link } from 'react-router-dom';
import { tools, type Tool } from '../tools/registry';
import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { readSessionFiles, clearSession, type SessionFile } from '../lib/file-session';
import { PDFDocument } from 'pdf-lib';
import { preloadOfficeWorker, runJob } from '../engine/engine-client';
import { pageOperations, type Phase, type SplitOptions } from '../engine/types';
import { filterSupportedFiles, MAX_TOTAL_SIZE, validateCount } from '../lib/validation';
import { uid } from '../lib/uid';
import { createZip } from '../lib/zip';
import { AttachmentPanel } from '../components/AttachmentPanel';
import { SplitPanel } from '../components/SplitPanel';
import { PageSelectPanel } from '../components/PageSelectPanel';
import { ReorderPanel } from '../components/ReorderPanel';
import { AnnotatePanel } from '../components/AnnotatePanel';
import { CropPanel } from '../components/CropPanel';
import { RotatePanel } from '../components/RotatePanel';
import { MergePanel, type PageRef } from '../components/MergePanel';
import { ToolOptionsForm, type Field } from '../components/ToolOptionsForm';
import { pdfToImages, extractText, assertSamePageOrder } from '../lib/pdf-client';
import { stampImage, jpegsToPdf, addTextLayer, type StampOptions } from '../engines/pdf-native';
import { SignPanel } from '../components/SignPanel';
import { FormFillPanel } from '../components/FormFillPanel';
import { ImageToolkitPanel, type ImageOutput } from '../components/ImageToolkitPanel';
import { RemoveBgPanel } from '../components/RemoveBgPanel';
import { ScanDocumentPanel } from '../components/ScanDocumentPanel';
import { RedactPanel, type Redactions } from '../components/RedactPanel';
import { EditTextPanel } from '../components/EditTextPanel';
import type { TextEdit } from '../engines/edit-text';
import { verifyTextEdits } from '../lib/edit-verify';
import { locale, tr } from '../lib/i18n';
import { ToolGuide } from '../components/ToolGuide';
import { AppWorkspace } from '../components/AppWorkspace';
import { AppIcon } from '../components/AppIcon';

const INITIAL_STATUS = tr('File asli tidak akan berubah.', 'Your original file stays unchanged.');

function conversionError(error: unknown) {
  if (!(error instanceof Error)) return tr('Konversi gagal.', 'Conversion failed.');
  if (error.name === 'PasswordException') return tr('PDF ini terkunci. Buka proteksinya terlebih dahulu.', 'This PDF requires a password. Unlock it first.');
  if (error.name === 'InvalidPDFException') return tr('PDF ini rusak atau tidak lengkap. Coba alat Perbaiki PDF.', 'Invalid or incomplete PDF. Try Repair PDF.');
  return error.message;
}

const STALL_AFTER_MS = 20000;
const STALL_HINT = tr(' Belum ada perubahan selama 20 detik. Kalau proses masih terhenti, muat ulang halaman dan coba lagi.', ' No progress for 20 seconds. If processing doesn\'t resume, reload the page and try again.');

const METADATA_FIELDS: Field[] = [
  { name: 'title', label: tr('Judul', 'Title'), type: 'text', placeholder: tr('Judul dokumen', 'Document title') },
  { name: 'author', label: tr('Penulis', 'Author'), type: 'text', placeholder: tr('Nama penulis', 'Author name') },
  { name: 'subject', label: tr('Subjek', 'Subject'), type: 'text', placeholder: tr('Topik dokumen', 'Document topic') },
  { name: 'keywords', label: tr('Kata kunci', 'Keywords'), type: 'text', placeholder: tr('Pisahkan kata kunci dengan koma', 'Separate keywords with commas') },
  { name: 'creator', label: tr('Aplikasi pembuat PDF', 'Created with'), type: 'text', placeholder: tr('Nama aplikasi', 'Application name') },
];

const FILE_COLORS = ['#E5322D', '#2FA36B', '#3B6FE0', '#8B5CF6', '#E88C30', '#0E9F9F'];

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 15.5V5" /><path d="m7.5 9.5 4.5-4.5 4.5 4.5" /><path d="M4 16.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-2.5" />
  </svg>
);

const PDF_TO_IMAGE_FIELDS: Field[] = [
  { name: 'format', label: 'Format', type: 'select', default: 'png', options: [{ value: 'png', label: 'PNG' }, { value: 'jpeg', label: 'JPEG' }] },
  { name: 'scale', label: tr('Resolusi', 'Resolution'), type: 'select', default: '2', options: [{ value: '1', label: tr('Standar (1x)', 'Standard (1x)') }, { value: '2', label: tr('Tinggi (2x)', 'High (2x)') }, { value: '3', label: tr('Maksimum (3x)', 'Maximum (3x)') }] },
];

const COMPRESS_FIELDS: Field[] = [
  { name: 'level', label: tr('Tingkat kompresi', 'Compression level'), type: 'select', default: 'ringan', options: [
    { value: 'ringan', label: tr('Ringan (teks tetap bisa dipilih)', 'Light (keeps text selectable)') },
    { value: 'sedang', label: tr('Sedang (gambar 144 dpi)', 'Medium (144 dpi images)') },
    { value: 'kuat', label: tr('Kuat (gambar 108 dpi)', 'Strong (108 dpi images)') },
  ] },
];

// Render ulang halaman jadi JPEG; skala 1 = 72 dpi.
const RASTER_LEVELS: Record<string, { scale: number; quality: number }> = {
  sedang: { scale: 2, quality: 0.7 },
  kuat: { scale: 1.5, quality: 0.5 },
};

const NUP_FIELDS: Field[] = [
  { name: 'layout', label: tr('Tata letak', 'Layout'), type: 'select', default: '2', options: [
    { value: '2', label: tr('2 halaman per lembar', '2 pages per sheet') },
    { value: '4', label: tr('4 halaman per lembar', '4 pages per sheet') },
    { value: 'booklet', label: tr('Buklet (lipat tengah)', 'Booklet (center fold)') },
  ] },
];

// Halaman tersensor dirender 144 dpi.
const REDACT_SCALE = 2;

const formatSize = (n: number) => n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toLocaleString(locale, { maximumFractionDigits: 1 })} MB`;

const SIMPLE_BUTTON_TOOLS = new Set(['image-to-pdf', 'office-to-pdf', 'sanitize']);

function AppSourceLabel({ files, label }: { files: SessionFile[]; label?: string }) {
  if (!files.length) return <>
    <span className="app-paper"><UploadIcon /></span>
    <span className="app-button"><AppIcon name="folder" />{label ?? tr('Pilih file', 'Choose files')}</span>
    <small>{tr('atau seret file ke sini', 'or drag files here')}</small>
  </>;
  return <>
    <AppIcon name="document" />
    <span>{files.length === 1 ? files[0].name : tr(`${files.length} file dipilih`, `${files.length} ${files.length === 1 ? 'file' : 'files'} selected`)}
      <small>{formatSize(files.reduce((total, file) => total + file.size, 0))}</small>
    </span>
    <strong>{tr('Ganti file', 'Replace')}</strong>
  </>;
}

export function ToolWorkspace({ appMode = false }: { appMode?: boolean }) {
  const { toolId } = useParams();
  const tool = tools.find((item) => item.id === toolId);
  if (!tool) return <div className="page">
    <h1>{tr('Alat tidak ditemukan', 'Tool not found')}</h1>
    <Link to="/tools">{tr('Lihat semua alat', 'Browse all tools')}</Link>
  </div>;
  const title = tool.searchName || tool.label;
  const panel = tool.id === 'text-to-pdf' ? <TextEditor /> : tool.id === 'scan-document'
    ? <ScanDocumentPanel accept={tool.accept} appMode={appMode} />
    : <Workspace key={tool.id} tool={tool} appMode={appMode} />;

  if (appMode) return <AppWorkspace tool={tool}>{panel}</AppWorkspace>;

  return <div className="workspace page">
    <Link className="back" to="/tools">← {tr('Semua alat', 'All tools')}</Link>
    <div className="eyebrow">{tr('Alat PrivaPDF', 'PrivaPDF tools')}</div>
    <h1>{title}</h1>
    <p className="lead">{tool.description}</p>
    {panel}
    <ToolGuide toolId={tool.id} />
  </div>;
}

function Workspace({ tool, appMode }: { tool: Tool; appMode: boolean }) {
  const toolId = tool.id;
  const ref = useRef<HTMLInputElement>(null);
  const addMoreRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<SessionFile[]>([]);
  const filesRef = useRef<SessionFile[]>([]);
  const [status, setStatus] = useState(INITIAL_STATUS);
  const [phase, setPhase] = useState<Phase>();
  const [pageCount, setPageCount] = useState(0);
  const [reorderOrder, setReorderOrder] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [stalled, setStalled] = useState(false);
  const lastProgressRef = useRef(0);
  const [dragOver, setDragOver] = useState(false);
  const [dropRejected, setDropRejected] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [protectPassword, setProtectPassword] = useState('');
  const [protectOwner, setProtectOwner] = useState('');
  useEffect(() => { filesRef.current = files; }, [files]);
  useEffect(() => {
    if (toolId === 'office-to-pdf' && files.length) return preloadOfficeWorker();
  }, [toolId, files]);
  useEffect(() => { const cleanup = () => clearSession(filesRef.current); window.addEventListener('pagehide', cleanup); window.addEventListener('beforeunload', cleanup); return () => { window.removeEventListener('pagehide', cleanup); window.removeEventListener('beforeunload', cleanup); cleanup(); }; }, []);

  // Identitas stabil untuk prop MergePanel — tanpa ini parent re-render akan me-reload dokumen dan mereset urutan user.
  // Dipanggil sebelum early return di bawah: jumlah hook harus sama di setiap render.
  const mergeFiles = useMemo(() => files.map((f) => ({ bytes: f.bytes, name: f.name })), [files]);

  const pdfLabel = toolId === 'attach-files' ? tr('Pilih PDF utama', 'Choose main PDF')
    : toolId === 'extract-attachments' ? tr('Pilih PDF', 'Choose PDF') : undefined;
  const attachments = !!pdfLabel;
  const pageOperation = pageOperations.find(id => id === toolId);
  const compare = toolId === 'compare';
  const pair = compare || toolId === 'insert-pages';
  const raster = toolId === 'grayscale' || toolId === 'flatten-image';
  const pickerDisabled = busy && (raster || toolId === 'extract-text' || appMode || attachments || pair || !!pageOperation || toolId === 'extract-images');
  const singleFile = !compare && toolId !== 'merge' && toolId !== 'image-toolkit' && toolId !== 'image-watermark';
  const needsPageCount = toolId === 'split' || toolId === 'delete-pages' || toolId === 'reorder-pages' || toolId === 'rotate';
  // Alat yang mengirim indeks halaman dari preview (pdf.js) ke mesin (pdf-lib): keduanya harus sepakat soal halaman.
  const pageIndexed = needsPageCount || ['redact', 'annotate', 'merge', 'edit-text', 'crop', 'sign', 'ocr'].includes(toolId ?? '');
  const checkPageOrder = async (list: SessionFile[]) => {
    if (!pageIndexed) return;
    try { for (const f of list) await assertSamePageOrder(f.bytes); } catch (e) { clearSession(list); throw e; }
  };

  const choose = async (list: FileList | null) => {
    if (!list?.length) return;
    setDropRejected(false);
    // Drop bisa membawa banyak file walau input-nya single — alat satu-file hanya ambil yang pertama.
    const accepted = filterSupportedFiles([...list], tool.accept).slice(0, singleFile ? 1 : undefined);
    if (!accepted.length) { setDropRejected(true); setStatus(tr('Format file ini belum didukung.', 'This file format isn\'t supported.')); return; }
    setPhase(undefined);
    if (compare && accepted.length > 2) {
      setStatus(tr('Pilih paling banyak dua PDF.', 'Choose up to two PDFs.'));
      return;
    }
    if (attachments || pair || pageOperation) setBusy(true);
    setStatus(tr('Membaca file…', 'Reading files…'));
    try {
      const next = await readSessionFiles(accepted, toolId === 'extract-attachments' ? MAX_TOTAL_SIZE : undefined);
      await checkPageOrder(next);
      setFiles(next);
      setPageCount(0);
      if (toolId === 'pdf-info' || toolId === 'verify-signature' || toolId === 'annotate' || toolId === 'bookmarks' || compare) setStatus(INITIAL_STATUS);
      else setStatus(attachments ? tr('PDF utama sudah siap.', 'Main PDF ready.') : tr('File siap diproses.', 'Ready to continue.'));
      if ((needsPageCount || toolId === 'reverse' || toolId === 'insert-pages') && next[0]) {
        const doc = await PDFDocument.load(next[0].bytes);
        const count = doc.getPageCount();
        setPageCount(count);
        if (toolId === 'reorder-pages') setReorderOrder(Array.from({ length: count }, (_, i) => i));
      }
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('File ini tidak bisa dibaca.', 'We couldn\'t read this file.')); }
    finally { if (attachments || pair || pageOperation) setBusy(false); }
  };

  const addFiles = async (list: FileList | null) => {
    if (!list || !list.length) return;
    const accepted = filterSupportedFiles([...list], tool.accept);
    if (!accepted.length) { setStatus(tr('Format file ini belum didukung.', 'This file format isn\'t supported.')); return; }
    setStatus(tr('Menambahkan file…', 'Adding files…'));
    try {
      // Batas 10 file / 120 MB berlaku untuk seluruh sesi, bukan per batch tambahan.
      validateCount([...files, ...accepted]);
      const more = await readSessionFiles(accepted);
      await checkPageOrder(more);
      setFiles((prev) => [...prev, ...more]);
      setStatus(tr(`${more.length} file ditambahkan. Sekarang ada ${files.length + more.length} file.`, `Added ${more.length} ${more.length === 1 ? 'file' : 'files'}. You now have ${files.length + more.length} ${files.length + more.length === 1 ? 'file' : 'files'}.`));
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('File ini tidak bisa dibaca.', 'We couldn\'t read this file.')); }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      setStatus(next.length ? tr(`Tersisa ${next.length} file.`, `${next.length} ${next.length === 1 ? 'file' : 'files'} left.`) : INITIAL_STATUS);
      return next;
    });
  };

  const downloadBlobs = (blobs: Blob[], names: string[], mime: string) => {
    blobs.forEach((blob, i) => {
      const url = URL.createObjectURL(new Blob([blob], { type: mime }));
      const a = document.createElement('a');
      a.href = url;
      a.download = names[i] || `privapdf-output-${i + 1}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  };

  const runWorker = async (operation: string, inputs: ArrayBuffer[], options?: Record<string, unknown>, mime = 'application/pdf', defaultExt = 'pdf', zipOutput = false) => {
    setBusy(true); setPhase(undefined); setStatus(tr('Memproses…', 'Processing…'));
    setStalled(false);
    lastProgressRef.current = Date.now();
    // Pemantau kemajuan: bila tidak ada event progres selama STALL_AFTER_MS,
    // tampilkan petunjuk muat-ulang di baris status (pernah terjadi: inisialisasi
    // WASM menggantung tanpa pesan apa pun di konteks tanpa SharedArrayBuffer).
    const stallTimer = window.setInterval(() => {
      if (Date.now() - lastProgressRef.current >= STALL_AFTER_MS) setStalled(true);
    }, 5000);
    try {
      let outputNames: string[] | undefined;
      const outputs = await runJob({ jobId: uid(), operation: operation as never, inputs, options } as never, (event: { type: string; phase?: Phase; progress?: number; outputNames?: string[]; status?: string }) => {
        setPhase(event.phase); outputNames = event.outputNames;
        lastProgressRef.current = Date.now();
        setStalled(false);
        if (event.type === 'progress') setStatus(event.status ?? `${tr('Memproses', 'Processing')} · ${Math.round((event.progress || 0) * 100)}%`);
      });
      const names = outputNames?.length ? outputNames : outputs.map((_, i) => `${files[0]?.name?.replace(/\.[^.]+$/, '') || 'document'}-${i + 1}.${defaultExt}`);
      if (zipOutput && outputs.length > 1) {
        setStatus(tr('Membuat file ZIP…', 'Creating ZIP file…'));
        const zipName = `${files[0]?.name?.replace(/\.[^.]+$/, '') || 'document'}.zip`;
        downloadBlobs([await createZip(outputs.map((b, i) => ({ name: names[i], bytes: b })))], [zipName], 'application/zip');
        setStatus(tr(`${outputs.length} file tersimpan dalam ${zipName}.`, `${zipName} contains ${outputs.length} ${outputs.length === 1 ? 'file' : 'files'}.`));
      } else {
        downloadBlobs(outputs.map((b) => new Blob([b])), names, mime);
        setStatus(tr(`Mengunduh ${outputs.length} file…`, `Downloading ${outputs.length} ${outputs.length === 1 ? 'file' : 'files'}.`));
      }
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('File tidak bisa diproses.', 'We couldn\'t process this file.')); }
    clearInterval(stallTimer);
    setBusy(false); setStalled(false);
  };

  const handleExtractImages = async () => {
    setBusy(true);
    setPhase(undefined);
    try {
      const { entries, skipped } = await extractImages(files[0].bytes, (n, total) =>
        setStatus(tr(`Membaca halaman ${n} dari ${total}…`, `Reading page ${n} of ${total}…`)));
      setStatus(tr('Membuat ZIP…', 'Creating ZIP…'));
      const name = files[0].name.replace(/\.pdf$/i, '') + '-images.zip';
      downloadBlobs([await createZip(entries)], [name], 'application/zip');
      setStatus(tr(`${entries.length} gambar dalam ZIP.`, `${entries.length} ${entries.length === 1 ? 'image' : 'images'} in ZIP.`) +
        (skipped ? tr(` ${skipped} gambar tidak bisa dibaca.`, ` Could not decode ${skipped} ${skipped === 1 ? 'image' : 'images'}.`) : ''));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : tr('Gambar tidak bisa diambil.', 'Could not extract images.'));
    } finally { setBusy(false); }
  };

  const handleSplit = (options: SplitOptions) => runWorker('split', [files[0].bytes], { ...options }, 'application/pdf', 'pdf', options.asZip === true);
  const handleDeletePages = (indices: number[]) => runWorker('delete-pages', [files[0].bytes], { indices });
  const handleReorder = () => runWorker('reorder-pages', [files[0].bytes], { order: reorderOrder });
  const handleAnnotate = (opts: Record<string, unknown>) => runWorker(toolId!, [files[0].bytes], opts);
  const handleCrop = (opts: Record<string, unknown>) => runWorker('crop', [files[0].bytes], opts);
  const handleMergePages = (refs: PageRef[]) => runWorker('merge-pages', files.map((f) => f.bytes), { refs });

  const handleFormTool = (values: Record<string, string | number>) => {
    const opts: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(values)) {
      if (typeof v === 'string' && v.trim()) opts[k] = v;
      else if (typeof v === 'number') opts[k] = v;
    }
    runWorker(toolId!, [files[0].bytes], opts);
  };

  const renderPdfToImages = async (values: Record<string, string | number>) => {
    const format = values.format as 'png' | 'jpeg';
    const scale = Number(values.scale) || 2;
    setBusy(true); setStatus(tr('Menyiapkan halaman…', 'Preparing pages…'));
    try {
      const blobs = await pdfToImages(files[0].bytes, { format, scale }, (cur, total) => setStatus(tr(`Menyiapkan halaman ${cur} dari ${total}…`, `Preparing page ${cur} of ${total}…`)));
      const names = blobs.map((_, i) => `${files[0].name.replace(/\.pdf$/i, '')}-${tr('hal', 'page')}-${i + 1}.${format === 'jpeg' ? 'jpg' : 'png'}`);
      return { blobs, names, format };
    } catch (e) {
      setStatus(e instanceof Error ? e.message : tr('Halaman tidak bisa diubah menjadi gambar.', 'We couldn\'t convert the pages to images.'));
      setBusy(false);
      return null;
    }
  };

  const handlePdfToImage = async (values: Record<string, string | number>) => {
    const out = await renderPdfToImages(values);
    if (!out) return;
    downloadBlobs(out.blobs, out.names, `image/${out.format}`);
    setStatus(tr(`Mengunduh ${out.blobs.length} gambar…`, `Downloading ${out.blobs.length} ${out.blobs.length === 1 ? 'image' : 'images'}.`));
    setBusy(false);
  };

  const handlePdfToImageZip = async (values: Record<string, string | number>) => {
    const out = await renderPdfToImages(values);
    if (!out) return;
    try {
      setStatus(tr('Membuat file ZIP…', 'Creating ZIP file…'));
      const bytes = await Promise.all(out.blobs.map((b) => b.arrayBuffer()));
      const zip = await createZip(bytes.map((b, i) => ({ name: out.names[i], bytes: b })));
      const zipName = `${files[0].name.replace(/\.pdf$/i, '')}-${tr('gambar', 'images')}.zip`;
      downloadBlobs([zip], [zipName], 'application/zip');
      setStatus(tr(`${out.blobs.length} gambar tersimpan dalam ${zipName}.`, `${zipName} contains ${out.blobs.length} ${out.blobs.length === 1 ? 'image' : 'images'}.`));
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('File ZIP tidak bisa dibuat.', 'We couldn\'t create the ZIP file.')); }
    setBusy(false);
  };

  const handleRaster = async (dpi: number, mode: RasterMode, threshold: number) => {
    setBusy(true);
    setStatus(tr('Menyiapkan halaman…', 'Preparing pages…'));
    try {
      const out = await imagePdf(files[0].bytes, dpi, mode, threshold, (n, total) =>
        setStatus(tr(`Mengubah halaman ${n} dari ${total}…`, `Converting page ${n} of ${total}…`)));
      downloadBuffer(out, `${mode}-${dpi}dpi`);
    } catch (e) { setStatus(conversionError(e)); }
    finally { setBusy(false); }
  };

  const handleExtractText = async (format: TextFormat) => {
    setBusy(true); setStatus(tr('Mengekstrak teks…', 'Extracting text…'));
    try {
      const result = await extractText(files[0].bytes, (cur, total) => setStatus(tr(`Mengambil teks dari halaman ${cur} dari ${total}…`, `Extracting text from page ${cur} of ${total}…`)), format);
      const mime = { txt: 'text/plain', md: 'text/markdown', html: 'text/html' }[format] + ';charset=utf-8';
      const name = files[0].name.replace(/\.pdf$/i, '') + '.' + format;
      downloadBlobs([new Blob([result.text], { type: mime })], [name], mime);
      setStatus(tr(`Berhasil mengambil ${result.text.length} karakter dari ${result.pages} halaman.`, `Extracted ${result.text.length} ${result.text.length === 1 ? 'character' : 'characters'} from ${result.pages} ${result.pages === 1 ? 'page' : 'pages'}.`));
    } catch (e) { setStatus(conversionError(e)); }
    setBusy(false);
  };

  const handleSign = async (opts: StampOptions) => {
    setBusy(true); setStatus(tr('Menempelkan tanda tangan…', 'Placing signature…'));
    try {
      const out = await stampImage(files[0].bytes, opts);
      downloadBlobs([new Blob([out])], [`${files[0].name.replace(/\.pdf$/i, '')}-${tr('ditandatangani', 'signed')}.pdf`], 'application/pdf');
      setStatus(tr('Mengunduh PDF yang sudah ditandatangani…', 'Downloading your signed PDF…'));
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('Tanda tangan tidak bisa ditambahkan ke PDF.', 'We couldn\'t add the signature to this PDF.')); }
    setBusy(false);
  };

  const downloadBuffer = (out: ArrayBuffer, suffix: string) => {
    downloadBlobs([new Blob([out])], [`${files[0].name.replace(/\.pdf$/i, '')}-${suffix}.pdf`], 'application/pdf');
    setStatus(tr('Unduhan PDF dimulai.', 'PDF download started.'));
  };

  const handleFormDownload = (out: ArrayBuffer) => {
    downloadBlobs([new Blob([out])], [`${files[0].name.replace(/\.pdf$/i, '')}-${tr('terisi', 'filled')}.pdf`], 'application/pdf');
    setStatus(tr('Mengunduh formulir yang sudah diisi…', 'Downloading your completed form.'));
  };

  const handleCompress = async (values: Record<string, string | number>) => {
    const raster = RASTER_LEVELS[values.level];
    if (!raster) { runWorker('compress', [files[0].bytes]); return; }
    const input = files[0].bytes;
    setBusy(true); setStatus(tr('Menyiapkan halaman…', 'Preparing pages…'));
    try {
      const blobs = await pdfToImages(input, { format: 'jpeg', ...raster }, (cur, total) => setStatus(tr(`Menyiapkan halaman ${cur} dari ${total}…`, `Preparing page ${cur} of ${total}…`)));
      setStatus(tr('Membuat PDF…', 'Creating PDF…'));
      const out = await jpegsToPdf(await Promise.all(blobs.map((b) => b.arrayBuffer())), raster.scale);
      const sizes = `${formatSize(input.byteLength)} → ${formatSize(out.byteLength)}`;
      // PDF teks/vektor justru membengkak saat dijadikan gambar — jangan unduhkan hasil yang lebih besar.
      if (out.byteLength >= input.byteLength) setStatus(tr(`Ukuran file tidak berkurang (${sizes}), jadi tidak ada file yang diunduh. Coba pilih Ringan, terutama untuk PDF berisi teks atau grafik.`, `The file didn't get smaller (${sizes}), so there's nothing to download. Try Light, especially for PDFs with text or graphics.`));
      else {
        downloadBuffer(out, tr('kompres', 'compressed'));
        setStatus(tr('Selesai.', 'Done.') + ` ${sizes} (−${Math.round((1 - out.byteLength / input.byteLength) * 100)}%).`);
      }
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('PDF ini tidak bisa dikompres.', 'We couldn\'t compress this PDF.')); }
    setBusy(false);
  };

  const handleRedact = async (boxes: Redactions) => {
    const pages = Object.keys(boxes).map(Number).filter((i) => boxes[i].length).sort((a, b) => a - b);
    setBusy(true); setStatus(tr('Menyiapkan halaman…', 'Preparing pages…'));
    try {
      const blobs = await pdfToImages(files[0].bytes, {
        format: 'jpeg', scale: REDACT_SCALE, quality: 0.85, pages,
        // Lebihkan 0,5 pt (1 px) di tiap sisi agar piksel tepi yang ter-antialias ikut tertutup penuh.
        draw: (ctx, page) => { ctx.fillStyle = '#000'; for (const b of boxes[page]) ctx.fillRect(b.x - 0.5, b.y - 0.5, b.w + 1, b.h + 1); },
      }, (cur, total) => setStatus(tr(`Menyiapkan halaman ${cur} dari ${total}…`, `Preparing page ${cur} of ${total}…`)));
      const jpgs = await Promise.all(blobs.map((b) => b.arrayBuffer()));
      setBusy(false);
      // Penyusunan butuh qpdf (WASM) — hanya boleh di worker; CSP halaman memblokir kompilasi WASM.
      await runWorker('redact', [files[0].bytes, ...jpgs], { pages, scale: REDACT_SCALE, filename: files[0].name });
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('Bagian yang kamu tandai belum berhasil disensor.', 'We couldn\'t redact the areas you marked.')); setBusy(false); }
  };

  const handleOcr = async (asText: boolean) => {
    setBusy(true);
    try {
      // tesseract.js dimuat hanya saat dipakai — tidak membebani bundel utama.
      const { ocrPdf } = await import('../lib/ocr');
      const pages = await ocrPdf(files[0].bytes, setStatus);
      const recognized = pages.filter((p) => !p.skipped).length;
      const skippedNote = pages.length > recognized ? tr(`. Ada ${pages.length - recognized} halaman yang dilewati karena sudah berisi teks`, `. ${pages.length - recognized} ${pages.length - recognized === 1 ? 'page' : 'pages'} skipped because the text was already there`) : '';
      if (asText) {
        downloadBlobs([new Blob([pages.map((p) => p.text).join('\n\n')], { type: 'text/plain;charset=utf-8' })], [`${files[0].name.replace(/\.pdf$/i, '')}.txt`], 'text/plain');
        setStatus(tr(`Mengunduh teks dari ${pages.length} halaman…`, `Downloading text from ${pages.length} ${pages.length === 1 ? 'page' : 'pages'}.`));
      } else if (!recognized) {
        setStatus(tr('Semua halaman sudah berisi teks. Kamu bisa langsung mencari atau menyalinnya.', 'Every page already has text. You can search or copy it without running OCR.'));
      } else {
        setStatus(tr('Membuat PDF…', 'Creating PDF…'));
        downloadBuffer(await addTextLayer(files[0].bytes, pages.map((p) => p.words)), 'ocr');
        setStatus(tr(`OCR selesai untuk ${recognized} halaman${skippedNote}.`, `OCR completed on ${recognized} ${recognized === 1 ? 'page' : 'pages'}${skippedNote}.`));
      }
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('OCR tidak bisa membaca dokumen ini.', 'OCR couldn\'t read this document.')); }
    setBusy(false);
  };

  const handleEditText = async (edits: TextEdit[]) => {
    setBusy(true); setPhase(undefined); setStatus(tr('Menyunting teks…', 'Editing text…'));
    try {
      let names: string[] | undefined;
      const [out] = await runJob({ jobId: uid(), operation: 'edit-text', inputs: [files[0].bytes], options: { edits, filename: files[0].name } }, (event) => { names = event.outputNames ?? names; });
      setStatus(tr('Memeriksa hasil…', 'Checking the result…'));
      // Diperiksa dari apa yang benar-benar bisa diekstrak pdf.js, bukan dari asumsi engine.
      const problems = await verifyTextEdits(files[0].bytes, out, edits);
      downloadBlobs([new Blob([out])], [names?.[0] ?? `${files[0].name.replace(/\.pdf$/i, '')}-${tr('diedit', 'edited')}.pdf`], 'application/pdf');
      setStatus(problems.length ? tr(`Periksa PDF yang kamu unduh. ${problems.join(' ')}`, `Check the downloaded PDF. ${problems.join(' ')}`) : tr(`${edits.length} perubahan sudah diterapkan. Teks lama di bagian yang diedit sudah dihapus.`, `Applied ${edits.length} ${edits.length === 1 ? 'change' : 'changes'} and removed the original text from the edited areas.`));
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('Perubahan teks tidak bisa disimpan.', 'We couldn\'t save your text changes.')); }
    setBusy(false);
  };

  const handleFlatten = () => runWorker('flatten', [files[0].bytes], { filename: files[0]?.name });

  const handleImageToolkit = async (items: ImageOutput[]) => {
    setBusy(true);
    try {
      if (items.length === 1) {
        downloadBlobs([items[0].blob], [items[0].name], items[0].blob.type);
        setStatus(tr(`Mengunduh ${items[0].name}…`, `Downloading ${items[0].name}.`));
      } else {
        setStatus(tr('Membuat file ZIP…', 'Creating ZIP file…'));
        const bytes = await Promise.all(items.map((i) => i.blob.arrayBuffer()));
        const zip = await createZip(bytes.map((b, i) => ({ name: items[i].name, bytes: b })));
        const zipName = tr('privapdf-gambar.zip', 'privapdf-images.zip');
        downloadBlobs([zip], [zipName], 'application/zip');
        setStatus(tr(`${items.length} gambar tersimpan dalam ${zipName}.`, `${zipName} contains ${items.length} ${items.length === 1 ? 'image' : 'images'}.`));
      }
    } catch (e) { setStatus(e instanceof Error ? e.message : tr('File ZIP tidak bisa dibuat.', 'We couldn\'t create the ZIP file.')); }
    setBusy(false);
  };

  const handleRemoveBg = (blob: Blob, background: string | null) => {
    downloadBlobs([blob], [`${files[0].name.replace(/\.[^.]+$/, '')}-${background ? tr('latar', 'background') : tr('transparan', 'transparent')}.png`], 'image/png');
    setStatus(background ? tr(`Mengunduh PNG dengan latar ${background}…`, `Downloading the PNG with a ${background} background.`) : tr('Mengunduh PNG transparan…', 'Downloading the transparent PNG.'));
  };

  const handleUnlock = () => runWorker('unlock', [files[0].bytes], unlockPassword.trim() ? { password: unlockPassword } : undefined);

  const handleProtect = () => {
    if (!protectPassword.trim()) { setStatus(tr('Buat kata sandi untuk membuka PDF.', 'Set a password to open the PDF.')); return; }
    const opts: Record<string, unknown> = { password: protectPassword, filename: files[0]?.name };
    if (protectOwner.trim()) opts.ownerPassword = protectOwner;
    runWorker('protect', [files[0].bytes], opts);
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragOver(false);
    if (!pickerDisabled) void choose(event.dataTransfer.files);
  };
  const secondFile = pair && <div className="pdf-second">
    <button type="button" className="ghost-btn" disabled={busy} onClick={() => addMoreRef.current?.click()}>
      {compare ? tr('Pilih PDF revisi', 'Choose revised PDF') : tr('Pilih PDF sisipan', 'Choose PDF to insert')}
    </button>
    {files[1] && <span>{files[1].name}</span>}
    <input ref={addMoreRef} type="file" hidden accept={tool.accept} onChange={async e => {
      const selected = e.target.files?.[0];
      e.target.value = '';
      if (!selected) return;
      setBusy(true);
      try {
        validateCount([files[0], selected]);
        if (!filterSupportedFiles([selected], tool.accept).length) throw new Error(tr('Pilih file PDF.', 'Choose a PDF.'));
        const [file] = await readSessionFiles([selected]);
        setFiles([files[0], file]);
        setStatus(INITIAL_STATUS);
      } catch (error) { setStatus(error instanceof Error ? error.message : tr('Pilih PDF lain.', 'Choose another PDF.')); }
      finally { setBusy(false); }
    }} />
  </div>;
  const sourceLabel = pair ? (files[0]?.name ?? (compare ? tr('Pilih satu atau dua PDF', 'Choose one or two PDFs') : tr('Pilih PDF utama', 'Choose main PDF'))) : pdfLabel;
  const appPickerClass = files.length ? 'app-source' : 'app-drop';

  return <>
    <button className={`${appMode ? appPickerClass : 'drop compact'} ${dragOver ? 'is-drag-over' : ''} ${dropRejected ? 'drop-rejected' : ''}`}
      disabled={pickerDisabled} onClick={() => ref.current?.click()}
      onDragEnter={(event) => { event.preventDefault(); setDragOver(true); }}
      onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; setDragOver(true); }}
      onDragLeave={(event) => { if (event.currentTarget === event.target) setDragOver(false); }} onDrop={handleDrop}>
      {appMode ? <AppSourceLabel files={pair ? files.slice(0, 1) : files} label={sourceLabel} /> : <>
        <strong className="drop-icon" aria-hidden="true"><UploadIcon/></strong>
        <span>{dropRejected ? tr('Format file belum didukung', 'Unsupported file format') : sourceLabel ? (files[0]?.name ?? sourceLabel) : files.length ? tr(`${files.length} file dipilih`, `${files.length} ${files.length === 1 ? 'file' : 'files'} selected`) : tr('Pilih file atau seret ke sini', 'Choose a file or drag it here')}</span>
        <small>{tr('File tetap di perangkatmu', 'Your files stay on your device')}</small>
      </>}
    </button>
    <input ref={ref} hidden type="file" accept={tool.accept} multiple={!singleFile} onChange={(e) => {
      void choose(e.target.files);
      if (attachments || pair || pageOperation || toolId === 'pdf-info' || toolId === 'extract-images') e.target.value = '';
    }} />

    {files.length > 0 && pageOperation && (pageCount > 0 || !['reverse', 'insert-pages'].includes(pageOperation)) && (
      <PageToolsPanel key={files[0].id} operation={pageOperation} busy={busy} appMode={appMode} count={pageCount}
        extra={secondFile} hasExtra={!!files[1]} run={options => runWorker(pageOperation,
          options.kind === 'pdf' ? files.map(file => file.bytes) : [files[0].bytes], { ...options, filename: files[0].name })} />
    )}
    {files.length > 0 && compare && secondFile}
    {files.length === 2 && compare && <ComparePanel key={files[0].id + files[1].id} files={files} />}
    {files.length > 0 && toolId === 'pdf-info' && <InspectPanel key={files[0].id} bytes={files[0].bytes} />}
    {files.length > 0 && toolId === 'extract-images' && (
      <button className="primary" disabled={busy} onClick={handleExtractImages}>{tr('Unduh gambar dalam ZIP', 'Download images as ZIP')}</button>
    )}

    {files.length > 0 && attachments && (
      <AttachmentPanel key={files[0].id} source={files[0]} extract={toolId === 'extract-attachments'}
        busy={busy} setBusy={setBusy} setStatus={setStatus} download={downloadBlobs} />
    )}

    {files.length > 0 && toolId === 'split' && pageCount > 0 && (
      <SplitPanel bytes={files[0].bytes} filename={files[0].name} pageCount={pageCount} onProcess={handleSplit} busy={busy} />
    )}

    {files.length > 0 && toolId === 'delete-pages' && pageCount > 0 && (
      <PageSelectPanel bytes={files[0].bytes} pageCount={pageCount} onProcess={handleDeletePages} busy={busy} title={tr('Hapus halaman', 'Delete pages')} hint={tr('Periksa pilihanmu. Halaman yang ditandai akan dihapus dari PDF baru.', 'Check your selection. Marked pages will be left out of the new PDF.')} />
    )}

    {files.length > 0 && toolId === 'reorder-pages' && pageCount > 0 && (
      <ReorderPanel bytes={files[0].bytes} pageCount={pageCount} order={reorderOrder} onOrderChange={setReorderOrder} onProcess={handleReorder} busy={busy} />
    )}

    {files.length > 0 && toolId === 'page-numbers' && (
      <AnnotatePanel bytes={files[0].bytes} mode="page-numbers" onProcess={handleAnnotate} busy={busy} />
    )}

    {files.length > 0 && toolId === 'watermark' && (
      <AnnotatePanel bytes={files[0].bytes} mode="watermark" onProcess={handleAnnotate} busy={busy} />
    )}

    {files.length > 0 && toolId === 'crop' && (
      <CropPanel bytes={files[0].bytes} onProcess={handleCrop} busy={busy} />
    )}

    {files.length > 0 && toolId === 'rotate' && pageCount > 0 && (
      <RotatePanel bytes={files[0].bytes} pageCount={pageCount} onProcess={(opts: Record<string, unknown>) => runWorker('rotate', [files[0].bytes], opts)} busy={busy} />
    )}

    {files.length > 0 && toolId === 'metadata' && (
      <ToolOptionsForm fields={METADATA_FIELDS} onProcess={handleFormTool} busy={busy} submitLabel={tr('Simpan metadata →', 'Save metadata →')} />
    )}

    {files.length > 0 && toolId === 'pdf-to-image' && (
      <ToolOptionsForm expandChoices={appMode} fields={PDF_TO_IMAGE_FIELDS} onProcess={handlePdfToImage} onSecondary={handlePdfToImageZip} secondaryLabel={tr('Unduh semua gambar dalam ZIP', 'Download all images as ZIP')} busy={busy} submitLabel={pageCount ? tr(`Ubah ${pageCount} halaman jadi gambar →`, `Convert ${pageCount} ${pageCount === 1 ? 'page' : 'pages'} to images →`) : tr('Ubah semua halaman jadi gambar →', 'Convert all pages to images →')} />
    )}

    {files.length > 0 && toolId === 'compress' && (
      <ToolOptionsForm expandChoices={appMode} fields={COMPRESS_FIELDS} onProcess={handleCompress} busy={busy} submitLabel={tr('Kompres PDF →', 'Compress PDF →')}>
        <p className="split-hint">{tr('Untuk hasil scan atau PDF yang berisi banyak foto, coba Sedang atau Kuat. Kedua pilihan ini mengubah halaman menjadi gambar sehingga teksnya tidak bisa dipilih atau dicari lagi.', 'Try Medium or Strong for scans and PDFs with lots of photos. Both turn pages into images, so you won\'t be able to select or search the text.')}</p>
      </ToolOptionsForm>
    )}

    {files.length > 0 && toolId === 'edit-text' && (
      <EditTextPanel bytes={files[0].bytes} onProcess={handleEditText} busy={busy} />
    )}

    {files.length > 0 && toolId === 'redact' && (
      <RedactPanel bytes={files[0].bytes} onProcess={handleRedact} busy={busy} />
    )}

    {files.length > 0 && toolId === 'n-up' && (
      <ToolOptionsForm expandChoices={appMode} fields={NUP_FIELDS} onProcess={(values) => runWorker('n-up', [files[0].bytes], { layout: values.layout, filename: files[0].name })} busy={busy} submitLabel={tr('Susun halaman →', 'Arrange pages →')}>
        <p className="split-hint">{tr('Untuk membuat buklet, cetak bolak-balik dengan pilihan balik di sisi pendek. Tumpuk lembarannya, lalu lipat di tengah. PrivaPDF menambahkan halaman kosong bila perlu agar jumlah halaman kelipatan empat.', 'For a booklet, print on both sides and flip on the short edge. Stack the sheets and fold them in half. PrivaPDF adds blank pages as needed to make the page count a multiple of four.')}</p>
      </ToolOptionsForm>
    )}

    {files.length > 0 && toolId === 'ocr' && (
      <ToolOptionsForm fields={[]} onProcess={() => handleOcr(false)} onSecondary={() => handleOcr(true)} secondaryLabel={tr('Unduh teks saja (.txt)', 'Download text only (.txt)')} busy={busy} submitLabel={tr('Buat PDF yang bisa dicari →', 'Make PDF searchable →')}>
        <p className="split-hint">{tr('OCR membaca teks bahasa Indonesia dan Inggris. Saat pertama dipakai, browser mengunduh sekitar 8 MB. Tiap halaman perlu beberapa detik. Halaman dengan setidaknya 100 karakter teks akan dilewati.', 'OCR reads Indonesian and English text. Your browser downloads about 8 MB on first use. Each page takes a few seconds. OCR skips pages that already have at least 100 characters of text.')}</p>
      </ToolOptionsForm>
    )}

    {files.length > 0 && toolId === 'extract-text' && (
      <ToolOptionsForm expandChoices={appMode} fields={[{ name: 'format', label: tr('Format keluaran', 'Output format'),
        type: 'select', default: 'txt', options: [{ value: 'txt', label: 'TXT' }, { value: 'md', label: 'Markdown (.md)' }, { value: 'html', label: 'HTML' }] }]}
        onProcess={values => handleExtractText(values.format as TextFormat)} busy={busy} submitLabel={tr('Ekstrak teks →', 'Extract text →')}>
        <p className="split-hint">{tr('Tingkat judul diperkirakan dari ukuran huruf. Untuk scan, gunakan OCR terlebih dahulu.', 'Heading levels are estimated from font sizes. For scans, run OCR first.')}</p>
      </ToolOptionsForm>
    )}
    {files.length > 0 && raster && <RasterPanel gray={toolId === 'grayscale'} busy={busy} run={handleRaster} />}
    {files.length > 0 && toolId === 'bookmarks' && <BookmarkPanel key={files[0].id} bytes={files[0].bytes} download={out => downloadBuffer(out, 'bookmarks')} />}
    {files.length > 0 && toolId === 'annotate' && <ReviewPanel key={files[0].id} bytes={files[0].bytes} download={out => downloadBuffer(out, 'annotated')} />}
    {files.length > 0 && toolId === 'verify-signature' && <SignaturePanel key={files[0].id} bytes={files[0].bytes} />}

    {files.length > 0 && toolId === 'sign' && (
      <SignPanel bytes={files[0].bytes} onProcess={handleSign} busy={busy} />
    )}

    {files.length > 0 && toolId === 'image-toolkit' && (
      <ImageToolkitPanel files={files} onProcess={handleImageToolkit} />
    )}

    {files.length > 0 && toolId === 'image-watermark' && (
      <AnnotatePanel bytes={files[0].bytes} mode="watermark" images={files} onImages={handleImageToolkit} busy={busy} />
    )}

    {files.length > 0 && toolId === 'remove-bg' && (
      <RemoveBgPanel bytes={files[0].bytes} onProcess={handleRemoveBg} busy={busy} />
    )}
    {files.length > 0 && toolId === 'fill-form' && (
      <FormFillPanel bytes={files[0].bytes} onProcess={handleFormDownload} busy={busy} />
    )}

    {files.length > 0 && toolId === 'flatten' && (
      <button className="primary" onClick={handleFlatten} disabled={busy}>
        {busy ? tr('Memproses…', 'Processing…') : tr('Ratakan formulir →', 'Flatten form →')}
      </button>
    )}

    {files.length > 0 && toolId === 'merge' && (
      <>
        <div className="merge-file-list">
          {files.map((file, i) => (
            <div key={file.id} className="merge-file-row">
              <span className="merge-file-dot" style={{ background: FILE_COLORS[i % FILE_COLORS.length] }} />
              <span className="merge-file-name">{file.name}</span>
              <button type="button" className="merge-file-remove" aria-label={tr(`Hapus ${file.name}`, `Remove ${file.name}`)} onClick={() => removeFile(i)} disabled={files.length <= 1}>✕</button>
            </div>
          ))}
        </div>
        <button className="ghost-btn add-more-btn" onClick={() => addMoreRef.current?.click()}>
          ＋ {tr('Tambah file PDF', 'Add PDF files')}
        </button>
        <input ref={addMoreRef} hidden type="file" accept={tool.accept} multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        <MergePanel files={mergeFiles} onProcess={handleMergePages} busy={busy} />
      </>
    )}

    {files.length > 0 && toolId === 'unlock' && (
      <div className="split-panel">
        <div className="tool-form">
          <div className="tool-form-field">
            <label className="tool-form-label" htmlFor="unlock-password">{tr('Kata sandi PDF (opsional)', 'PDF password (optional)')}</label>
            <input id="unlock-password" type="password" className="tool-form-input" value={unlockPassword} placeholder={tr('Kosongkan jika PDF bisa dibuka tanpa kata sandi', 'Leave blank if the PDF opens without a password')} onChange={(e) => setUnlockPassword(e.target.value)} />
          </div>
        </div>
        <button className="primary" onClick={handleUnlock} disabled={busy}>
          {busy ? tr('Memproses…', 'Processing…') : tr('Hapus proteksi →', 'Unlock PDF →')}
        </button>
      </div>
    )}

    {files.length > 0 && toolId === 'protect' && (
      <div className="split-panel">
        <div className="tool-form">
          <div className="tool-form-field">
            <label className="tool-form-label" htmlFor="protect-password">{tr('Kata sandi untuk membuka PDF (wajib)', 'Password to open the PDF (required)')}</label>
            <input id="protect-password" type="password" className="tool-form-input" value={protectPassword} placeholder={tr('Masukkan kata sandi baru', 'Enter a new password')} onChange={(e) => setProtectPassword(e.target.value)} />
          </div>
          <div className="tool-form-field">
            <label className="tool-form-label" htmlFor="protect-owner">{tr('Kata sandi pemilik (opsional)', 'Owner password (optional)')}</label>
            <input id="protect-owner" type="password" className="tool-form-input" value={protectOwner} placeholder={tr('Kosongkan untuk memakai kata sandi yang sama', 'Leave blank to use the same password')} onChange={(e) => setProtectOwner(e.target.value)} />
          </div>
        </div>
        <button className="primary" onClick={handleProtect} disabled={busy}>
          {busy ? tr('Memproses…', 'Processing…') : tr('Lindungi PDF →', 'Protect PDF →')}
        </button>
      </div>
    )}

    {files.length > 0 && SIMPLE_BUTTON_TOOLS.has(toolId!) && (
      <button className="primary" onClick={() => {
        const opts = toolId === 'image-to-pdf' ? { type: /\.jpe?g$/i.test(files[0]?.name ?? '') ? 'jpg' : 'png' } : toolId === 'office-to-pdf' || toolId === 'sanitize' ? { filename: files[0]?.name } : undefined;
        runWorker(toolId!, files.map((f) => f.bytes), opts);
      }} disabled={busy}>{busy ? tr('Memproses…', 'Processing…') : toolId === 'sanitize' ? tr('Bersihkan PDF →', 'Sanitize PDF →') : tr('Ubah ke PDF →', 'Convert to PDF →')}</button>
    )}

    <div className="status" role="status" aria-live="polite" hidden={appMode && status === INITIAL_STATUS}>
      <span className={phase ? 'pulse' : ''} />{status}{stalled && (toolId === 'office-to-pdf'
        ? tr(' Biarkan halaman ini terbuka selama proses berlangsung.', ' Keep this page open while the conversion runs.')
        : STALL_HINT)}
    </div>
  </>;
}
