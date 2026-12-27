import type { CSSProperties } from 'react';
import { ToolIcon } from './ToolIcon';

const colors: Record<string, string> = {
  'text-to-pdf': '#3065cb',
  'grayscale': '#475467',
  'flatten-image': '#107d81',
  'bookmarks': '#8f53bc',
  'annotate': '#bf6c1e',
  'verify-signature': '#158461',
  'resize': '#217cba',
  'split-page': '#dd7132',
  'insert-pages': '#0c947a',
  'header-footer': '#9851bb',
  'reverse': '#3476cd',
  'compare': '#395fc1',
  'repair': '#b26929',
  'extract-images': '#118f89',
  'pdf-info': '#517599',
  merge: '#3767ec', split: '#ec7a25', compress: '#8950e6', sign: '#159977',
  'image-to-pdf': '#ec4860', 'office-to-pdf': '#118dc9', 'delete-pages': '#dc5268',
  'reorder-pages': '#126ddc', 'page-numbers': '#109a94', rotate: '#8758df', 'n-up': '#188cc1',
  crop: '#de6647', watermark: '#3981db', 'edit-text': '#0e9a80', metadata: '#cf558a',
  'fill-form': '#ee803e', flatten: '#4273b3', 'pdf-to-image': '#169a77', ocr: '#9a50cf',
  'attach-files': '#0B8A81', 'extract-attachments': '#5269C4',
  'extract-text': '#278eaa', 'image-toolkit': '#387dd2', 'image-watermark': '#d76d32',
  'remove-bg': '#ce4985', unlock: '#169788', protect: '#ca5931', redact: '#344358', sanitize: '#8460cd',
};

export function AppToolIcon({ id }: { id: string }) {
  return <span className="app-glyph" aria-hidden="true" style={{ '--tone': colors[id] || '#3767ec' } as CSSProperties}>
    <ToolIcon id={id} />
  </span>;
}
