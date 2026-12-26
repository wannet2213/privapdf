import { useEffect, useId, useRef, useState } from 'react';
import { initialDocumentQuad, type DocumentQuad } from '../lib/document-geometry';
import { createScanPdf, detectScanPhotoCorners, importScanPhoto, renderScanAppearance, type ScanImage } from '../lib/document-scan';
import { tr } from '../lib/i18n';
import { reorder } from '../lib/reorder';
import { openScanDraft, type PendingScanPhoto, type ScanDraftPage, type ScanDraftStore } from '../lib/scan-draft';
import { MAX_FILE_SIZE, MAX_SESSION_FILES, validateCount } from '../lib/validation';
import { ScanCornerEditor } from './ScanCornerEditor';
import { ToolIcon } from './ToolIcon';

type ScanPage = ScanDraftPage & {
  url: string;
  originalThumbnailUrl: string;
  previewUrl?: string;
  thumbnailUrl?: string;
};
type PageAppearance = Pick<ScanPage, 'quad' | 'filter'>;
const filters: { value: ScanImage['filter']; label: string; description?: string }[] = [
  { value: 'color', label: tr('Warna', 'Color') },
  { value: 'clean', label: tr('Dokumen Bersih', 'Clean Document'), description: tr('Meratakan pencahayaan tanpa menghilangkan warna dokumen.', 'Evens out the lighting and keeps the original colors.') },
  { value: 'adaptive', label: tr('Hitam-putih adaptif', 'Adaptive Black and White'), description: tr('Cocok untuk halaman berisi teks. Pilih Dokumen Bersih untuk mempertahankan warna atau arsiran.', 'Best for text. Choose Clean Document to preserve colors and shading.') },
  { value: 'gray', label: tr('Abu-abu', 'Grayscale') },
  { value: 'contrast', label: tr('Kontras tinggi', 'High contrast') },
];

function toDraftPage({ url: _url, originalThumbnailUrl: _original, previewUrl: _preview, thumbnailUrl: _thumbnail, ...page }: ScanPage) {
  return page;
}

type ScannerProps = { accept?: string; appMode?: boolean };

export function ScanDocumentPanel({ accept, appMode }: ScannerProps) {
  const [session, setSession] = useState(0);
  return <ScanDocumentSession key={session} accept={accept} appMode={appMode} restart={() => setSession((value) => value + 1)} />;
}

function ScanDocumentSession({ accept, appMode, restart }: ScannerProps & { restart: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const picker = useRef<'open' | 'returning' | null>(null);
  const mounted = useRef(false);
  const urls = useRef(new Set<string>());
  const processing = useRef(false);
  const draftStore = useRef<ScanDraftStore | null>(null);
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [selected, setSelected] = useState('');
  const [draft, setDraft] = useState<DocumentQuad | null>(null);
  const cornerHelpId = useId();
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [storageError, setStorageError] = useState(false);
  const busy = restoring || working;
  const pageIndex = pages.findIndex((page) => page.url === selected);
  const current = pages[pageIndex];
  const currentRaster = current?.edited ?? current;
  const currentFilter = filters.find((filter) => filter.value === current?.filter);
  const full = pages.length >= MAX_SESSION_FILES;
  const openPicker = () => { picker.current = 'open'; };
  const finishPicker = () => { picker.current = document.hidden ? 'returning' : null; };

  const run = async (message: string, action: () => Promise<void>) => {
    if (restoring || processing.current) return;
    processing.current = true;
    setWorking(true);
    setError('');
    setStatus(message);
    try {
      await action();
    } catch (cause) {
      if (mounted.current) {
        setStatus('');
        setError(cause instanceof Error ? cause.message : tr('Foto tidak bisa diproses.', 'We couldn\'t process this photo.'));
      }
    } finally {
      processing.current = false;
      if (mounted.current) setWorking(false);
    }
  };

  const objectUrl = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    urls.current.add(url);
    return url;
  };

  const releaseUrl = (url?: string) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    urls.current.delete(url);
  };

  const withUrls = (page: ScanDraftPage): ScanPage => ({
    ...page,
    url: objectUrl(page.photo),
    originalThumbnailUrl: objectUrl(page.thumbnail),
    previewUrl: page.edited && objectUrl(page.edited.photo),
    thumbnailUrl: page.edited && objectUrl(page.edited.thumbnail),
  });

  const saveToDraft = async (entries: (ScanDraftPage | PendingScanPhoto)[]) => {
    try {
      if (entries.length) await draftStore.current?.save(entries);
    } catch {
      if (mounted.current) setStorageError(true);
    }
  };

  const commitPage = async (page: ScanPage) => {
    await saveToDraft([toDraftPage(page)]);
    if (!mounted.current) return false;
    setPages((previous) => previous.map((item) => item.url === page.url ? page : item));
    return true;
  };

  const importPhotos = async (entries: PendingScanPhoto[], recovering = false) => {
    const errors: string[] = [];
    let added = 0;
    let originalKept = false;
    for (const { file, position } of entries) {
      let scan: ScanDraftPage;
      try {
        scan = { ...await importScanPhoto(file), position, size: file.size, quad: null, rotation: 0, filter: 'color' };
      } catch (cause) {
        if (!mounted.current) return;
        if (file.size && file.size <= MAX_FILE_SIZE) {
          try {
            await draftStore.current?.remove(position);
          } catch {
            if (mounted.current) setStorageError(true);
          }
        }
        errors.push(cause instanceof Error ? cause.message : tr('Foto ini tidak bisa dibuka.', 'We couldn\'t open this photo.'));
        continue;
      }
      if (!mounted.current) return;

      await saveToDraft([scan]);
      if (!mounted.current) return;
      const page = withUrls(scan);
      setPages((previous) => [...previous, page].sort((a, b) => a.position - b.position));
      setSelected(page.url);
      added++;
      // Resume decoding after a reload without repeating optional high-memory corrections.
      if (recovering) continue;
      try {
        const detectedQuad = await detectScanPhotoCorners(scan.photo);
        if (!mounted.current) return;
        if (!detectedQuad) continue;
        const correctionFitsPreview = scan.width <= 4096 && scan.height <= 4096;
        const edited = correctionFitsPreview
          ? await renderScanAppearance({ photo: scan.photo, quad: detectedQuad, filter: 'color' })
          : undefined;
        if (!mounted.current) return;
        const previewUrl = edited ? objectUrl(edited.photo) : undefined;
        const thumbnailUrl = edited ? objectUrl(edited.thumbnail) : undefined;
        await commitPage({ ...page, detectedQuad, edited, previewUrl, thumbnailUrl, quad: edited ? detectedQuad : null });
      } catch {
        originalKept = true;
      }
    }
    if (!mounted.current) return;
    if (errors.length) setError(errors.join(' '));
    if (!recovering) setStatus(added
      ? tr(`${added} halaman ditambahkan.`, `${added} ${added === 1 ? 'page' : 'pages'} added.`)
        + (originalKept ? tr(' Koreksi otomatis gagal untuk sebagian foto. Foto aslinya tetap ada di daftar.', ' Some photos couldn\'t be corrected automatically. The originals are still in the list.') : '')
      : '');
    return added;
  };

  const addFiles = (files: File[]) => run(tr('Membaca foto…', 'Reading photos…'), async () => {
    validateCount([...pages, ...files]);
    const lastPosition = pages.at(-1)?.position ?? 0;
    const entries = files.map((file, index) => ({ file, position: lastPosition + index + 1 }));
    // Store the camera result before decoding so a reload can also resume an unfinished import.
    await saveToDraft(entries.filter(({ file }) => file.size > 0 && file.size <= MAX_FILE_SIZE));
    if (mounted.current) await importPhotos(entries);
  });

  const updateAppearance = async (change: Partial<PageAppearance>) => {
    const edited = await renderScanAppearance({ ...current, ...change });
    if (!mounted.current) return false;
    const previewUrl = edited ? objectUrl(edited.photo) : undefined;
    const thumbnailUrl = edited ? objectUrl(edited.thumbnail) : undefined;
    if (!await commitPage({ ...current, ...change, edited, previewUrl, thumbnailUrl })) return false;
    releaseUrl(current.previewUrl);
    releaseUrl(current.thumbnailUrl);
    return true;
  };

  const changeFilter = (filter: ScanPage['filter']) => run(tr('Menyiapkan pratinjau filter…', 'Preparing filter preview…'), async () => {
    if (await updateAppearance({ filter })) {
      setStatus(tr(`Filter diterapkan pada halaman ${pageIndex + 1}.`, `Filter applied to page ${pageIndex + 1}.`));
    }
  });

  const editCorners = (corners: DocumentQuad | null) => {
    setDraft(corners);
    setStatus('');
  };

  const detectCorners = () => run(tr('Mendeteksi sudut dokumen…', 'Detecting document corners…'), async () => {
    const corners = await detectScanPhotoCorners(current.photo) ?? current.detectedQuad;
    if (!mounted.current) return;
    if (!corners) {
      setStatus(tr('Tepi dokumen belum terdeteksi. Seret penanda ke tiap sudut.', 'We couldn\'t find the edges. Drag each marker to a corner.'));
      return;
    }
    if (!await commitPage({ ...current, detectedQuad: corners })) return;
    setDraft(corners);
    setStatus(tr('Periksa letak penanda, lalu pilih Terapkan sudut.', 'Check the markers, then select Apply corners.'));
  });

  const applyCorners = () => run(tr('Mengoreksi perspektif…', 'Correcting perspective…'), async () => {
    if (!draft || !current) return;
    if (!await updateAppearance({ quad: draft })) return;
    setDraft(null);
    setStatus(tr('Perspektif sudah diperbaiki.', 'Perspective corrected.'));
  });

  const useOriginal = () => run(tr('Menyiapkan pratinjau…', 'Preparing preview…'), async () => {
    if (await updateAppearance({ quad: null })) setStatus(tr('Halaman ini kembali ke sudut pandang foto asli.', 'This page now uses the original perspective.'));
  });

  const movePage = (target: number) => run('', async () => {
    const other = pages[target];
    const moved = { ...current, position: other.position };
    const displaced = { ...other, position: current.position };
    const next = reorder(pages, pageIndex, target);
    next[target] = moved;
    next[pageIndex] = displaced;
    await saveToDraft([toDraftPage(moved), toDraftPage(displaced)]);
    if (mounted.current) setPages(next);
  });

  const remove = () => run('', async () => {
    try {
      await draftStore.current?.remove(current.position);
    } catch {
      throw new Error(tr('Halaman belum terhapus dari draf. Coba lagi.', 'We couldn\'t remove this page from the draft. Try again.'));
    }
    if (!mounted.current) return;
    releaseUrl(selected);
    releaseUrl(current.originalThumbnailUrl);
    releaseUrl(current.previewUrl);
    releaseUrl(current.thumbnailUrl);
    const next = pages.filter((page) => page.url !== selected);
    setPages(next);
    setSelected((next[pageIndex] ?? next[pageIndex - 1])?.url ?? '');
    setStatus(tr('Halaman dihapus.', 'Page removed.'));
  });

  const save = () => run(tr('Membuat PDF…', 'Creating PDF…'), async () => {
    const pdf = await createScanPdf(pages.map(({ edited, photo, rotation, jpegOrientation, normalizeOnExport }) => edited
      ? { photo: edited.photo, rotation }
      : { photo, rotation, jpegOrientation, normalizeOnExport }));
    if (!mounted.current) return;
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.download = tr('hasil-scan.pdf', 'scanned-document.pdf');
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(tr('Unduhan PDF dimulai.', 'PDF download started.'));
  });

  useEffect(() => {
    let active = true;
    let discarded = false;
    let restarted = false;
    let reloading = false;
    let hiddenOutsidePicker = false;
    mounted.current = true;
    const activeUrls = urls.current;
    const canIdentifyReload = 'onpageswap' in window;

    const releaseUrls = () => {
      activeUrls.forEach((url) => URL.revokeObjectURL(url));
      activeUrls.clear();
    };
    const discard = () => {
      if (discarded) return;
      discarded = true;
      mounted.current = false;
      void draftStore.current?.discard().catch(() => {});
      draftStore.current = null;
      releaseUrls();
      setPages([]);
      setSelected('');
      setDraft(null);
      setStatus('');
      setRestoring(true);
    };
    const resume = () => {
      if (discarded && !restarted && !document.hidden) {
        restarted = true;
        restart();
      }
    };
    const onPageSwap = (event: PageSwapEvent) => {
      reloading = event.activation?.navigationType === 'reload';
      if (!reloading) discard();
    };
    const onPageHide = (event: PageTransitionEvent) => {
      if (!reloading && (canIdentifyReload || event.persisted)) discard();
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        if (reloading || picker.current) return;
        // Older browsers can only distinguish a background switch from reload when this document resumes.
        if (canIdentifyReload) discard();
        else hiddenOutsidePicker = true;
        return;
      }
      if (picker.current === 'returning') picker.current = null;
      if (hiddenOutsidePicker) discard();
      resume();
    };

    const restore = async () => {
      try {
        const store = openScanDraft();
        draftStore.current = store;
        const entries = await store.load();
        if (!active || discarded) return;
        const restored = entries.filter((entry) => 'photo' in entry).map(withUrls);
        setPages(restored);
        setSelected(restored.at(-1)?.url ?? '');
        const pending = entries.filter((entry) => 'file' in entry);
        const resumed = pending.length ? await importPhotos(pending, true) : 0;
        if (active && !discarded && (restored.length || resumed)) setStatus(tr('Draf terakhir sudah dipulihkan.', 'Your last scan has been restored.'));
      } catch {
        if (active && !discarded) setStorageError(true);
      } finally {
        if (active && !discarded) setRestoring(false);
      }
    };
    void restore();
    window.addEventListener('pageswap', onPageSwap);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', resume);
    document.addEventListener('visibilitychange', onVisibilityChange);
    const fileInputs = [input.current, cameraInput.current];
    fileInputs.forEach((field) => field?.addEventListener('cancel', finishPicker));
    return () => {
      active = false;
      mounted.current = false;
      const store = draftStore.current;
      draftStore.current = null;
      window.removeEventListener('pageswap', onPageSwap);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', resume);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      fileInputs.forEach((field) => field?.removeEventListener('cancel', finishPicker));
      releaseUrls();
      // Strict Mode reconnects effects immediately without leaving the scanner.
      queueMicrotask(() => {
        if (mounted.current || reloading) store?.close();
        else void store?.discard().catch(() => {});
      });
    };
  }, []);

  const start = appMode && !pages.length;
  return <section className={start ? 'scan-panel app-scan-start' : 'scan-panel'} aria-label={tr('Pemindai dokumen', 'Document scanner')}>
    {start && <img src="/scan-illustration.webp" alt="" />}
    <div className="scan-sources">
      <label className={`primary scan-device-camera${busy || draft || full ? ' is-disabled' : ''}`}>
        <ToolIcon id="scan-document" />
        {tr('Kamera perangkat', 'Device camera')}
        <input ref={cameraInput} type="file" accept="image/*" capture="environment" disabled={busy || !!draft || full}
          onClick={openPicker} onChange={(event) => {
          finishPicker();
          const picker = event.currentTarget;
          const file = picker.files?.[0];
          picker.value = '';
          if (file) void addFiles([file]);
        }} />
      </label>
      <button type="button" className="ghost-btn" disabled={busy || !!draft || full} onClick={() => input.current?.click()}>{tr('Pilih foto', 'Choose photos')}</button>
      <input ref={input} hidden type="file" accept={accept} multiple onClick={openPicker} onChange={(event) => {
        finishPicker();
        const files = Array.from(event.currentTarget.files ?? []);
        event.currentTarget.value = '';
        if (files.length) void addFiles(files);
      }} />
    </div>

    {error && <p className="scan-error" role="alert">{error}</p>}
    {storageError && <p className="scan-error" role="alert">{tr('Browser tidak bisa menyimpan perubahan terakhir. Unduh PDF sebelum memuat ulang halaman.', 'Your browser couldn\'t save the latest changes. Download the PDF before reloading this page.')}</p>}
    {start ? <p className="app-scan-note">{restoring ? tr('Membuka draf terakhir…', 'Opening your last scan…')
      : tr('Unduh PDF sebelum keluar. Draf akan dihapus saat kamu meninggalkan pemindai.', 'Download your PDF before leaving the scanner. Leaving clears your draft.')}</p>
      : <div className="scan-body">
      <div className="scan-stage">
        {current && draft ? <ScanCornerEditor src={current.url} width={current.width} height={current.height}
          quad={draft} onChange={editCorners} controlsId={cornerHelpId} disabled={busy} />
          : current ? <div className="scan-preview" aria-busy={busy}>
            <img src={current.previewUrl ?? current.url} alt={tr(`Pratinjau halaman ${pageIndex + 1}`, `Preview of page ${pageIndex + 1}`)}
              style={{ transform: `rotate(${current.rotation}deg)` }} />
          </div> : <div className="scan-empty">
            <ToolIcon id="scan-document" />
            <p>{restoring ? tr('Membuka draf terakhir…', 'Opening your last scan…')
              : busy ? tr('Menyiapkan foto…', 'Preparing your photo…')
              : tr('Tambahkan foto untuk melihat pratinjau.', 'Add a photo to see a preview.')}</p>
          </div>}
      </div>

      <div className="scan-pages">
        <div className="scan-pages-heading">
          <h2>{tr('Halaman', 'Pages')}</h2>
          <span>{pages.length} / {MAX_SESSION_FILES}</span>
        </div>
        {pages.length ? <>
          <ol className="scan-page-list">{pages.map((page, index) => <li key={page.url}>
            <button type="button" className="scan-thumbnail" aria-pressed={page.url === selected}
              aria-label={tr(`Pilih halaman ${index + 1}`, `Select page ${index + 1}`)} disabled={busy || !!draft}
              onClick={() => setSelected(page.url)}>
              <img src={page.thumbnailUrl ?? page.originalThumbnailUrl} alt="" style={{ transform: `rotate(${page.rotation}deg)` }} />
              <span>{index + 1}</span>
            </button>
          </li>)}</ol>
          {current && !draft && <p className="scan-source-resolution">
            {tr('Foto asli', 'Original photo')} · {current.width} × {current.height} px
            {(current.edited || current.rotation !== 0) && <><br />
              {tr('Hasil', 'Result')} · {current.rotation % 180 ? currentRaster.height : currentRaster.width} × {current.rotation % 180 ? currentRaster.width : currentRaster.height} px
            </>}
          </p>}
          {current && (draft ? <div className="scan-perspective">
            <h3>{tr('Atur sudut dokumen', 'Adjust document corners')}</h3>
            <p id={cornerHelpId}>{tr('Seret setiap penanda ke sudut dokumen. Kalau memakai keyboard, pilih penandanya lalu gunakan tombol panah.', 'Drag each marker to a corner of the document. You can also select a marker and move it with the arrow keys.')}</p>
            <div className="scan-edits">
              <button type="button" className="ghost-btn" disabled={busy} onClick={() => void detectCorners()}>{tr('Atur sudut otomatis', 'Detect corners automatically')}</button>
              <button type="button" className="ghost-btn" disabled={busy} onClick={() => editCorners(initialDocumentQuad)}>{tr('Atur ulang sudut', 'Reset corners')}</button>
              <button type="button" className="ghost-btn is-active" disabled={busy} onClick={() => void applyCorners()}>{tr('Terapkan sudut', 'Apply corners')}</button>
              <button type="button" className="ghost-btn" disabled={busy} onClick={() => editCorners(null)}>{tr('Batal', 'Cancel')}</button>
            </div>
            <p className="scan-corner-status" role="status">{status}</p>
          </div> : <div className="scan-edit">
            <div className="scan-perspective">
              <h3>{tr('Perspektif', 'Perspective')}</h3>
              <p>{current.quad ? tr('Perspektif halaman ini sudah diperbaiki.', 'Perspective corrected for this page.')
                : current.detectedQuad ? tr('Sudut sudah terdeteksi. Pilih Atur sudut untuk memeriksa dan menerapkannya.', 'Corners detected. Select Adjust corners to review and apply them.')
                : tr('Tepi dokumen belum terdeteksi. Kamu bisa mengatur sudutnya sendiri.', 'We couldn\'t find the edges. You can set the corners yourself.')}</p>
              <div className="scan-edits">
                <button type="button" className="ghost-btn" disabled={busy}
                  onClick={() => editCorners(current.quad ?? current.detectedQuad ?? initialDocumentQuad)}>{tr('Atur sudut', 'Adjust corners')}</button>
                {current.quad && <button type="button" className="ghost-btn" disabled={busy} onClick={() => void useOriginal()}>{tr('Pakai foto asli', 'Use original photo')}</button>}
              </div>
            </div>
            {appMode ? <fieldset className="app-filters-scan">
              <legend>{tr('Filter halaman', 'Page filter')}</legend>
              {filters.map(({ value, label }) => <button key={value} type="button" className="ghost-btn"
                aria-pressed={current.filter === value} disabled={busy} onClick={() => void changeFilter(value)}>{label}</button>)}
            </fieldset> : <label>{tr('Filter halaman', 'Page filter')}
              <select value={current.filter} disabled={busy} onChange={(event) => void changeFilter(event.target.value as ScanPage['filter'])}>
                {filters.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>}
            {currentFilter?.description && <p className="scan-filter-hint">{currentFilter.description}</p>}
            <div className="scan-edits">
              <button type="button" className="ghost-btn" disabled={busy} onClick={() => void run('', async () => { await commitPage({ ...current, rotation: (current.rotation + 90) % 360 }); })}>{tr('Putar 90°', 'Rotate 90°')}</button>
              <button type="button" className="ghost-btn" disabled={busy || pageIndex === 0} onClick={() => void movePage(pageIndex - 1)}>{tr('← Geser ke kiri', '← Move left')}</button>
              <button type="button" className="ghost-btn" disabled={busy || pageIndex === pages.length - 1} onClick={() => void movePage(pageIndex + 1)}>{tr('Geser ke kanan →', 'Move right →')}</button>
              <button type="button" className="ghost-btn scan-remove" disabled={busy} onClick={() => void remove()}>{tr('Hapus halaman', 'Remove page')}</button>
            </div>
          </div>)}
        </> : <p>{tr(`Ambil foto atau pilih dari galeri. Kamu bisa menambahkan hingga ${MAX_SESSION_FILES} foto.`, `Take a photo or choose one from your gallery. You can add up to ${MAX_SESSION_FILES} photos.`)}</p>}
        <div className="scan-save">
          <button type="button" className="primary" disabled={busy || !!draft || !pages.length} onClick={() => void save()}>{tr('Unduh PDF', 'Download PDF')}</button>
          <small>{tr('PDF ukuran A4 · Diproses di perangkatmu', 'A4 PDF · Processed on your device')}<br />
            {tr('Unduh PDF sebelum keluar. Draf akan dihapus saat kamu meninggalkan pemindai.', 'Download your PDF before leaving the scanner. Leaving clears your draft.')}</small>
        </div>
      </div>
    </div>}
    <p className="scan-status" role="status">{draft ? '' : status}</p>
  </section>;
}
