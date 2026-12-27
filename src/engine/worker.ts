import { processPages } from '../engines/page-tools';
import { PDFDocument } from 'pdf-lib';
import { saveBookmarks, type Bookmark } from '../engines/bookmarks';
import { inspectPdf } from '../engines/inspect';
import {
  mergePdf, mergePages, splitPdfEach, splitPdfGroups, splitPdfRanges, rotatePdf, imageToPdf,
  deletePages, reorderPages, addPageNumbers, addWatermark, updateMetadata, cropPages, compressPdf, unlockPdf, protectPdf, flattenForm, sanitizePdf, redactPdf, nUpPdf, type NupLayout,
} from '../engines/pdf-native';
import { attachFiles, extractAttachments } from '../engines/attachments';
import { officeToPdf, preloadOfficeConverter } from '../engines/office-native';
import { editText, type TextEdit } from '../engines/edit-text';
import { isJobRequest, errorEvent } from './protocol';
import { validateMagicBytes } from '../lib/validation';
import { pageOperations, type SplitMode } from './types';
import { tr } from '../lib/i18n';

const PAGE = tr('hal', 'page');
const PDF_OPS = new Set([...pageOperations, 'pdf-info', 'bookmarks', 'merge', 'merge-pages', 'split', 'rotate', 'delete-pages', 'reorder-pages', 'page-numbers', 'watermark', 'metadata', 'crop', 'compress', 'unlock', 'protect', 'flatten', 'sanitize', 'n-up', 'edit-text']);

self.onmessage = async (e: MessageEvent) => {
  const req = e.data;
  if (req?.type === 'preload-office') {
    preloadOfficeConverter();
    return;
  }
  if (!isJobRequest(req)) return;
  const send = (x: unknown, transfer: Transferable[] = []) => self.postMessage(x, { transfer });
  try {
    send({ jobId: req.jobId, type: 'progress', phase: 'validate', progress: .15 });
    const extensions: Record<string, string> = {
      'image-to-pdf': String(req.options?.type || 'png'),
      'office-to-pdf': String(req.options?.filename || 'document.docx').split('.').pop()?.toLowerCase() || 'docx',
    };
    if (req.operation === 'image-to-pdf' || req.operation === 'office-to-pdf') validateMagicBytes(req.inputs[0], extensions[req.operation]);
    else if (req.operation === 'attach-files' || req.operation === 'extract-attachments') validateMagicBytes(req.inputs[0], 'pdf');
    else if (req.operation === 'redact') req.inputs.forEach((input, i) => validateMagicBytes(input, i ? 'jpg' : 'pdf'));
    else if (PDF_OPS.has(req.operation)) req.inputs.forEach((input) => validateMagicBytes(input, 'pdf'));

    send({ jobId: req.jobId, type: 'progress', phase: 'load engine', progress: .35 });
    let outputs: ArrayBuffer[] = [];
    let outputNames: string[] | undefined;

    const pageOperation = pageOperations.find(operation => operation === req.operation);
    if (pageOperation) {
      outputs = [await processPages(pageOperation, req.inputs, req.options)];
      const base = String(req.options?.filename ?? 'document').replace(/\.pdf$/i, '');
      outputNames = [`${base}-${req.operation}.pdf`];
    } else if (req.operation === 'bookmarks') {
      if (!Array.isArray(req.options?.rows)) throw new Error(tr('Daftar penanda tidak valid.', 'Invalid bookmarks.'));
      const doc = await PDFDocument.load(req.inputs[0], { updateMetadata: false });
      outputs = [await saveBookmarks(doc, req.options.rows as Bookmark[])];
    } else if (req.operation === 'pdf-info') {
      outputs = [new TextEncoder().encode(JSON.stringify(await inspectPdf(req.inputs[0]))).buffer];
    } else if (req.operation === 'attach-files') {
      const names = req.options?.names;
      if (!Array.isArray(names) || names.length !== req.inputs.length - 1 || !names.every(name => typeof name === 'string')) {
        throw new Error(tr('Daftar lampiran tidak bisa dibaca. Pilih kembali file yang ingin disematkan.', 'We couldn\'t read the attachment list. Choose the files again.'));
      }
      outputs = [await attachFiles(req.inputs[0], req.inputs.slice(1).map((bytes, i) => ({ name: names[i], bytes })))];
    } else if (req.operation === 'extract-attachments') {
      const files = await extractAttachments(req.inputs[0]);
      outputs = files.map(file => file.bytes);
      outputNames = files.map(file => file.name);
    } else if (req.operation === 'merge') {
      outputs = [await mergePdf(req.inputs)];
    } else if (req.operation === 'merge-pages') {
      const refs = (req.options?.refs as { file: number; page: number }[]) || [];
      if (!refs.length) throw new Error(tr('Pilih halaman yang ingin digabungkan.', 'Select the pages you want to merge.'));
      outputs = [await mergePages(req.inputs, refs)];
    } else if (req.operation === 'split') {
      const mode = (req.options?.mode as SplitMode) || 'each';
      const baseName = String(req.options?.filename || 'document');
      if (mode === 'ranges') {
        const ranges = (req.options?.ranges as [number, number][]) || [];
        if (!ranges.length) throw new Error(tr('Masukkan rentang halaman.', 'Enter a page range.'));
        outputs = await splitPdfRanges(req.inputs[0], ranges);
        outputNames = ranges.map(([s, en]) => `${baseName.replace(/\.pdf$/i, '')}-${PAGE}-${s === en ? s + 1 : `${s + 1}-${en + 1}`}.pdf`);
      } else if (mode === 'groups') {
        const groups = (req.options?.groups as number[][]) || [];
        if (!groups.filter((g) => g.length).length) throw new Error(tr('Buat setidaknya satu kelompok halaman.', 'Create at least one group of pages.'));
        outputs = await splitPdfGroups(req.inputs[0], groups);
        outputNames = groups.filter((g) => g.length).map((g, i) => `${baseName.replace(/\.pdf$/i, '')}-${tr('grup', 'group')}-${i + 1}-${PAGE}-${g.map((p) => p + 1).join('-')}.pdf`);
      } else {
        const indices = (req.options?.indices as number[]) || [];
        if (!indices.length) throw new Error(tr('Pilih setidaknya satu halaman.', 'Select at least one page.'));
        outputs = await splitPdfEach(req.inputs[0], indices);
        outputNames = indices.map((idx) => `${baseName.replace(/\.pdf$/i, '')}-${PAGE}-${idx + 1}.pdf`);
      }
    } else if (req.operation === 'rotate') {
      // Format baru: pages[{index, angle}]; format lama: angle tunggal untuk semua halaman
      const perPage = req.options?.pages as { index: number; angle: number }[] | undefined;
      if (perPage?.length) {
        // Grup halaman per sudut, terapkan berurutan
        const byAngle = new Map<number, number[]>();
        for (const p of perPage) {
          const arr = byAngle.get(p.angle) ?? [];
          arr.push(p.index);
          byAngle.set(p.angle, arr);
        }
        let buf = req.inputs[0];
        for (const [angle, pages] of byAngle) {
          buf = await rotatePdf(buf, { angle, pages });
        }
        outputs = [buf];
      } else {
        outputs = [await rotatePdf(req.inputs[0], Number(req.options?.angle) || 90)];
      }
    } else if (req.operation === 'image-to-pdf') {
      outputs = [await imageToPdf(req.inputs[0], (req.options?.type as 'png' | 'jpg') || 'png')];
    } else if (req.operation === 'office-to-pdf') {
      const result = await officeToPdf(req.inputs[0], String(req.options?.filename || 'document.docx'), (percent, status, converting) => send({
        jobId: req.jobId, type: 'progress', phase: converting ? 'process' : 'load engine',
        progress: percent / 100, status,
      }));
      outputs = [result.data as ArrayBuffer];
      outputNames = [result.filename];
    } else if (req.operation === 'delete-pages') {
      const indices = (req.options?.indices as number[]) || [];
      if (!indices.length) throw new Error(tr('Pilih halaman yang ingin dihapus.', 'Select the pages you want to delete.'));
      outputs = [await deletePages(req.inputs[0], indices)];
    } else if (req.operation === 'reorder-pages') {
      const order = (req.options?.order as number[]) || [];
      if (!order.length) throw new Error(tr('Atur urutan halaman terlebih dahulu.', 'Choose the page order first.'));
      outputs = [await reorderPages(req.inputs[0], order)];
    } else if (req.operation === 'page-numbers') {
      outputs = [await addPageNumbers(req.inputs[0], req.options as never)];
    } else if (req.operation === 'watermark') {
      const img = req.options?.imageBytes;
      if (img instanceof ArrayBuffer) validateMagicBytes(img, String(req.options?.imageType || 'png'));
      outputs = [await addWatermark(req.inputs[0], req.options as never)];
    } else if (req.operation === 'metadata') {
      outputs = [await updateMetadata(req.inputs[0], req.options as never)];
    } else if (req.operation === 'crop') {
      outputs = [await cropPages(req.inputs[0], req.options as never)];
    } else if (req.operation === 'compress') {
      outputs = [await compressPdf(req.inputs[0])];
    } else if (req.operation === 'unlock') {
      const password = typeof req.options?.password === 'string' ? req.options.password : undefined;
      outputs = [await unlockPdf(req.inputs[0], password)];
    } else if (req.operation === 'protect') {
      const password = typeof req.options?.password === 'string' ? req.options.password : '';
      if (!password) throw new Error(tr('Masukkan kata sandi untuk PDF ini.', 'Enter a password for this PDF.'));
      const ownerPassword = typeof req.options?.ownerPassword === 'string' && req.options.ownerPassword ? req.options.ownerPassword : undefined;
      const baseName = String(req.options?.filename || 'document').replace(/\.pdf$/i, '');
      outputs = [await protectPdf(req.inputs[0], { password, ownerPassword })];
      outputNames = [`${baseName}-${tr('terproteksi', 'protected')}.pdf`];
    } else if (req.operation === 'flatten') {
      const baseName = String(req.options?.filename || 'document').replace(/\.pdf$/i, '');
      outputs = [await flattenForm(req.inputs[0])];
      outputNames = [`${baseName}-flat.pdf`];
    } else if (req.operation === 'sanitize') {
      const baseName = String(req.options?.filename || 'document').replace(/\.pdf$/i, '');
      outputs = [await sanitizePdf(req.inputs[0])];
      outputNames = [`${baseName}-${tr('bersih', 'clean')}.pdf`];
    } else if (req.operation === 'redact') {
      // inputs: [pdf, jpg halaman pages[0], jpg halaman pages[1], …]
      const pages = (req.options?.pages as number[]) || [];
      if (!pages.length || pages.length !== req.inputs.length - 1) throw new Error(tr('Tandai bagian yang ingin disensor.', 'Mark the areas you want to redact.'));
      const baseName = String(req.options?.filename || 'document').replace(/\.pdf$/i, '');
      outputs = [await redactPdf(req.inputs[0], new Map(pages.map((p, i) => [p, req.inputs[i + 1]])), Number(req.options?.scale) || 2)];
      outputNames = [`${baseName}-${tr('disensor', 'redacted')}.pdf`];
    } else if (req.operation === 'n-up') {
      const layout = String(req.options?.layout || '2') as NupLayout;
      if (!['2', '4', 'booklet'].includes(layout)) throw new Error(tr('Pilih tata letak yang tersedia.', 'Choose one of the available layouts.'));
      const baseName = String(req.options?.filename || 'document').replace(/\.pdf$/i, '');
      outputs = [await nUpPdf(req.inputs[0], layout)];
      outputNames = [`${baseName}-${layout === 'booklet' ? tr('buklet', 'booklet') : `${layout}-${tr('per-lembar', 'per-sheet')}`}.pdf`];
    } else if (req.operation === 'edit-text') {
      const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
      const edits = (Array.isArray(req.options?.edits) ? req.options.edits : []) as TextEdit[];
      if (!edits.length) throw new Error(tr('Belum ada teks yang diubah.', 'You haven\'t changed any text yet.'));
      if (!edits.every((e) => typeof e?.text === 'string' && [e.page, e.x, e.y, e.size, e.rotation].every(isNum) && (e.rect === undefined || (Array.isArray(e.rect) && e.rect.length === 4 && e.rect.every(isNum))))) {
        throw new Error(tr('Perubahan teks tidak bisa diterapkan. Periksa kembali isianmu.', 'We couldn\'t apply the text changes. Check your edits and try again.'));
      }
      const baseName = String(req.options?.filename || 'document').replace(/\.pdf$/i, '');
      outputs = [await editText(req.inputs[0], edits)];
      outputNames = [`${baseName}-${tr('diedit', 'edited')}.pdf`];
    } else {
      throw new Error(tr(`PrivaPDF belum mendukung operasi “${req.operation}”.`, `PrivaPDF doesn't support the “${req.operation}” operation.`));
    }

    send({ jobId: req.jobId, type: 'progress', phase: 'process', progress: .8, status: tr('Memproses dokumen…', 'Processing document…') });
    send({ jobId: req.jobId, type: 'progress', phase: 'sanitize', progress: .9, status: tr('Memeriksa hasil…', 'Checking the result…') });
    send({ jobId: req.jobId, type: 'progress', phase: 'finalize', progress: 1, status: tr('Menyiapkan unduhan…', 'Preparing your download…') });
    send({ jobId: req.jobId, type: 'result', outputs, outputNames }, outputs);
  } catch (err) {
    send(errorEvent(req.jobId, err instanceof Error ? err.message : tr('File tidak bisa diproses.', 'We couldn\'t process this file.')));
  }
};
