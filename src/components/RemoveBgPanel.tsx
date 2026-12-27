import { useEffect, useRef, useState } from 'react';
import { applyKey, cornerColor, flattenOnColor } from '../lib/remove-bg';
import { removeBackgroundAI, type BgModelQuality } from '../lib/remove-bg-ai';
import { removeBackgroundImgly, type ImglyModel } from '../lib/remove-bg-imgly';
import { tr } from '../lib/i18n';

interface RemoveBgPanelProps {
  bytes: ArrayBuffer;
  /** `background` = warna latar hasil (#rrggbb), atau null bila transparan. */
  onProcess: (blob: Blob, background: string | null) => void;
  busy: boolean;
}

// Merah/biru: kebutuhan umum pas foto; warna lain lewat pemilih warna.
const BG_PRESETS: { label: string; value: string | null }[] = [
  { label: tr('Transparan', 'Transparent'), value: null },
  { label: tr('Putih', 'White'), value: '#ffffff' },
  { label: tr('Merah', 'Red'), value: '#db1f26' },
  { label: tr('Biru', 'Blue'), value: '#1d4fa3' },
];

const rgbHex = (c: [number, number, number]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
const hexRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

// Varian imgly dari pilihan panel. "Cepat" tidak ada di sini karena memakai
// u2netp + onnxruntime-web sendiri (remove-bg-ai.ts).
const IMGLY_MODEL: Partial<Record<BgModelQuality, ImglyModel>> = {
  'imgly-fp32': 'isnet',
  'imgly-fp16': 'isnet_fp16',
  'imgly-quint8': 'isnet_quint8',
};

type Mode = 'ai' | 'solid';

export function RemoveBgPanel({ bytes, onProcess, busy }: RemoveBgPanelProps) {
  const [mode, setMode] = useState<Mode>('ai');
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();
  const [background, setBackground] = useState<string | null>(null);

  // ---- Mode warna solid (ringan, instan) ----
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageDataRef = useRef<ImageData | null>(null);
  const [refColor, setRefColor] = useState('#ffffff');
  const [tolerance, setTolerance] = useState(45);
  const [softness, setSoftness] = useState(25);
  const [keyMode, setKeyMode] = useState<'edges' | 'global'>('edges');
  const [solidReady, setSolidReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError(undefined);
    setReady(false);
    setSolidReady(false);
    setResultUrl(null);
    setResultBlob(null);
    createImageBitmap(new Blob([bytes]))
      .then((bitmap) => {
        if (cancelled) {
          bitmap.close();
          return;
        }
        const off = new OffscreenCanvas(bitmap.width, bitmap.height);
        const ctx = off.getContext('2d')!;
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();
        const imageData = ctx.getImageData(0, 0, off.width, off.height);
        imageDataRef.current = imageData;
        setRefColor(rgbHex(cornerColor(imageData.data, off.width, off.height)));
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setError(tr('Gambar tidak bisa dibuka. Periksa apakah filenya rusak.', 'We couldn\'t open this image. Check that the file isn\'t damaged.'));
      });
    return () => {
      cancelled = true;
    };
  }, [bytes]);

  useEffect(() => {
    // Decoding the source and painting the debounced preview finish at different times.
    setSolidReady(false);
    if (mode !== 'solid' || !ready) return;
    const timer = setTimeout(() => {
      const source = imageDataRef.current;
      const canvas = canvasRef.current;
      if (!source || !canvas) return;
      const data = new Uint8ClampedArray(source.data);
      applyKey(data, source.width, source.height, { ref: hexRgb(refColor), tolerance, softness, mode: keyMode });
      canvas.width = source.width;
      canvas.height = source.height;
      const ctx = canvas.getContext('2d');
      if (!ctx || ctx.isContextLost?.()) {
        setError(tr('Gambar tidak bisa diproses. Coba ukuran yang lebih kecil.', 'Could not process the image. Try a smaller size.'));
        return;
      }
      ctx.putImageData(new ImageData(data, source.width, source.height), 0, 0);
      setSolidReady(true);
    }, 120);
    return () => clearTimeout(timer);
  }, [mode, ready, refColor, tolerance, softness, keyMode]);

  /** Kirim hasil: apa adanya bila transparan, atau diratakan ke warna latar terpilih. */
  const finish = async (blob: Blob) => {
    if (!background) { onProcess(blob, null); return; }
    try {
      const bitmap = await createImageBitmap(blob);
      const off = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = off.getContext('2d')!;
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const image = ctx.getImageData(0, 0, off.width, off.height);
      flattenOnColor(image.data, hexRgb(background));
      ctx.putImageData(image, 0, 0);
      onProcess(await off.convertToBlob({ type: 'image/png' }), background);
    } catch {
      setError(tr('Warna latar tidak bisa diterapkan.', 'We couldn\'t change the background color.'));
    }
  };

  const downloadSolid = () => {
    const canvas = canvasRef.current;
    if (!canvas || !solidReady) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        setError(tr('File PNG tidak bisa dibuat.', 'We couldn\'t create the PNG.'));
        return;
      }
      void finish(blob);
    }, 'image/png');
  };

  // ---- Mode AI (U²-Net/ISNet bawaan + imgly) ----
  const [quality, setQuality] = useState<BgModelQuality>('imgly-fp16');
  const [elapsed, setElapsed] = useState(0);
  const tickerRef = useRef<number | null>(null);

  const startTicker = () => {
    const started = Date.now();
    setElapsed(0);
    if (tickerRef.current) clearInterval(tickerRef.current);
    tickerRef.current = window.setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000);
  };
  const stopTicker = () => {
    if (tickerRef.current) {
      clearInterval(tickerRef.current);
      tickerRef.current = null;
    }
  };
  useEffect(() => () => stopTicker(), []);

  const runAi = async () => {
    setAiBusy(true);
    setError(undefined);
    setResultUrl(null);
    setResultBlob(null);
    startTicker();
    try {
      const onStatus = (message: string) => {
        stopTicker();
        setStatusText(message);
      };
      const imglyModel = IMGLY_MODEL[quality];
      const blob = imglyModel
        ? await removeBackgroundImgly(bytes, imglyModel, onStatus)
        : await removeBackgroundAI(bytes, onStatus);
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : tr('Gambar tidak bisa dikonversi.', 'We couldn\'t convert this image.'));
    }
    stopTicker();
    setStatusText('');
    setAiBusy(false);
  };

  const downloadAi = () => {
    if (resultBlob) void finish(resultBlob);
  };

  // Pratinjau: warna latar CSS di belakang gambar transparan — tanpa memproses ulang piksel.
  const previewBg = background ? { backgroundColor: background } : undefined;
  const downloadLabel = background ? tr('Unduh PNG dengan latar berwarna →', 'Download PNG with background →') : tr('Unduh PNG transparan →', 'Download transparent PNG →');
  const backgroundPicker = (
    <fieldset className="tool-form-field removebg-bg">
      <legend className="tool-form-label">{tr('Latar baru', 'New background')}</legend>
      <div className="removebg-color-row">
        {BG_PRESETS.map((p) => (
          <button key={p.label} type="button" className={`ghost-btn ${background === p.value ? 'is-active' : ''}`} aria-pressed={background === p.value} disabled={busy} onClick={() => setBackground(p.value)}>
            {p.value && <span className="removebg-swatch" style={{ background: p.value }} aria-hidden="true" />}
            {p.label}
          </button>
        ))}
        <label className="removebg-custom">
          <input type="color" value={background ?? '#ffffff'} disabled={busy} onChange={(e) => setBackground(e.target.value)} aria-label={tr('Pilih warna latar lain', 'Choose a different background color')} />
          {tr('Warna lain', 'Custom color')}
        </label>
      </div>
    </fieldset>
  );

  if (error) return <div className="preview-error" role="alert">{error}</div>;

  return (
    <div className="split-panel">
      <div className="preview-heading">
        <span>{tr('Hapus latar', 'Remove background')}</span>
        <small>{mode === 'ai' ? tr('Gunakan AI untuk memisahkan objek dari latar foto.', 'Use AI to separate the subject from the background.') : tr('Cocok untuk foto produk, logo, atau tangkapan layar dengan latar satu warna.', 'Works well for product photos, logos, and screenshots with a single background color.')}</small>
      </div>
      <div className="split-tabs" role="tablist" aria-label={tr('Cara menghapus latar', 'How to remove the background')}>
        <button role="tab" aria-selected={mode === 'ai'} className={`split-tab ${mode === 'ai' ? 'is-active' : ''}`} onClick={() => setMode('ai')}>{tr('Otomatis dengan AI', 'Automatic (AI)')}</button>
        <button role="tab" aria-selected={mode === 'solid'} className={`split-tab ${mode === 'solid' ? 'is-active' : ''}`} onClick={() => setMode('solid')}>{tr('Satu warna', 'Solid color')}</button>
      </div>

      {mode === 'ai' ? (
        <>
          <p className="split-hint">
            {tr('Keempat model berjalan di browser. Saat pertama dipakai, browser mengunduh ONNX (sekitar 11 MB) dan model yang kamu pilih.', 'All four models run in your browser. The first time you use AI, your browser downloads the ONNX runtime (about 11 MB) and the model you choose.')}
          </p>
          <div className="tool-form">
            <div className="tool-form-field">
              <label className="tool-form-label" htmlFor="rb-quality">{tr('Pilih model AI', 'Choose an AI model')}</label>
              <select id="rb-quality" className="tool-form-input" value={quality} disabled={aiBusy || busy} onChange={(e) => setQuality(e.target.value as BgModelQuality)}>
                <option value="imgly-fp32">{tr('Maksimal', 'Maximum')} · imgly ISNet fp32, 168 MB</option>
                <option value="imgly-fp16">{tr('Seimbang', 'Balanced')} · imgly ISNet fp16, 84 MB</option>
                <option value="imgly-quint8">{tr('Ringan', 'Light')} · imgly ISNet quint8, 42 MB</option>
                <option value="cepat">{tr('Cepat', 'Fast')} · u2netp, 4 MB</option>
              </select>
            </div>
          </div>
          {resultUrl ? (
            <>
              <div className="removebg-stage">
                <img src={resultUrl} alt={tr('Foto setelah latar dihapus', 'Photo with background removed')} className="removebg-canvas" style={previewBg} />
              </div>
              <div className="tool-form">{backgroundPicker}</div>
              <button className="primary" onClick={downloadAi} disabled={busy || aiBusy}>
                {downloadLabel}
              </button>
              <button className="ghost-btn" onClick={() => { setResultUrl(null); setResultBlob(null); }} disabled={aiBusy}>{tr('Coba lagi', 'Try again')}</button>
            </>
          ) : (
            <>
              <button className="primary" onClick={runAi} disabled={aiBusy || busy}>
                {aiBusy ? tr('Memproses…', 'Processing…') : tr('Hapus latar dengan AI →', 'Remove background with AI →')}
              </button>
              {aiBusy && (
                <div className="status" role="status">{statusText || tr('Memproses…', 'Processing…')}{elapsed ? ` (${elapsed}s)` : ''}</div>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <div className="removebg-stage">
            <canvas ref={canvasRef} className="removebg-canvas" style={{ visibility: ready ? 'visible' : 'hidden', ...previewBg }} />
          </div>
          <div className="tool-form">
            <div className="tool-form-field">
              <label className="tool-form-label" htmlFor="rb-color">{tr('Warna yang ingin dihapus', 'Color to remove')}</label>
              <div className="removebg-color-row">
                <input id="rb-color" type="color" value={refColor} disabled={busy} onChange={(e) => setRefColor(e.target.value)} />
                <button type="button" className="ghost-btn" disabled={busy} onClick={() => {
                  const d = imageDataRef.current;
                  if (d) setRefColor(rgbHex(cornerColor(d.data, d.width, d.height)));
                }}>{tr('Deteksi lagi dari sudut gambar', 'Sample the corners again')}</button>
              </div>
            </div>
            <div className="tool-form-field">
              <label className="tool-form-label" htmlFor="rb-tol">{tr('Toleransi', 'Tolerance')}: {tolerance}</label>
              <input id="rb-tol" type="range" min={0} max={120} step={1} value={tolerance} disabled={busy} onChange={(e) => setTolerance(Number(e.target.value))} />
            </div>
            <div className="tool-form-field">
              <label className="tool-form-label" htmlFor="rb-soft">{tr('Kelembutan tepi', 'Edge softness')}: {softness}</label>
              <input id="rb-soft" type="range" min={0} max={80} step={1} value={softness} disabled={busy} onChange={(e) => setSoftness(Number(e.target.value))} />
            </div>
            <div className="tool-form-field">
              <label className="tool-form-label" htmlFor="rb-mode">Mode</label>
              <select id="rb-mode" className="tool-form-input" value={keyMode} disabled={busy} onChange={(e) => setKeyMode(e.target.value as 'edges' | 'global')}>
                <option value="edges">{tr('Mulai dari tepi agar warna serupa di tengah tetap ada', 'Start at the edges to keep matching colors in the center')}</option>
                <option value="global">{tr('Hapus warna serupa di seluruh gambar', 'Remove matching colors throughout the image')}</option>
              </select>
            </div>
            {backgroundPicker}
          </div>
          <button className="primary" onClick={downloadSolid} disabled={busy || !solidReady}>
            {busy || !solidReady ? tr('Memproses…', 'Processing…') : downloadLabel}
          </button>
        </>
      )}
    </div>
  );
}
