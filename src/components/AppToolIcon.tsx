import type { CSSProperties } from 'react';
import { ToolIcon } from './ToolIcon';

const colors: Record<string, string> = {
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
