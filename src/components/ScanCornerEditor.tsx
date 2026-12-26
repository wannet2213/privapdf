import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { isDocumentQuad, type DocumentPoint, type DocumentQuad } from '../lib/document-geometry';
import { tr } from '../lib/i18n';

const cornerLabels = [
  tr('Sudut kiri atas', 'Top-left corner'),
  tr('Sudut kanan atas', 'Top-right corner'),
  tr('Sudut kanan bawah', 'Bottom-right corner'),
  tr('Sudut kiri bawah', 'Bottom-left corner'),
];
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function ScanCornerEditor({ src, width, height, quad, onChange, controlsId, disabled }: {
  src: string;
  width: number;
  height: number;
  quad: DocumentQuad;
  onChange: (quad: DocumentQuad) => void;
  controlsId: string;
  disabled: boolean;
}) {
  const image = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  const moveCorner = (index: number, { x, y }: DocumentPoint) => {
    const next: [DocumentPoint, DocumentPoint, DocumentPoint, DocumentPoint] = [...quad];
    next[index] = { x: clamp(x), y: clamp(y) };
    if (isDocumentQuad(next)) onChange(next);
  };

  const startDrag = (event: PointerEvent<HTMLButtonElement>, point: DocumentPoint) => {
    if (!image.current || event.button !== 0 || drag.current) return;
    const bounds = image.current.getBoundingClientRect();
    drag.current = {
      id: event.pointerId,
      x: (event.clientX - bounds.left) / bounds.width - point.x,
      y: (event.clientY - bounds.top) / bounds.height - point.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    if (!image.current || drag.current?.id !== event.pointerId) return;
    const bounds = image.current.getBoundingClientRect();
    moveCorner(index, {
      x: (event.clientX - bounds.left) / bounds.width - drag.current.x,
      y: (event.clientY - bounds.top) / bounds.height - drag.current.y,
    });
  };

  const moveWithKeyboard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.shiftKey ? 0.025 : 0.005;
    const { x, y } = quad[index];
    let point: DocumentPoint;
    switch (event.key) {
      case 'ArrowLeft': point = { x: x - step, y }; break;
      case 'ArrowRight': point = { x: x + step, y }; break;
      case 'ArrowUp': point = { x, y: y - step }; break;
      case 'ArrowDown': point = { x, y: y + step }; break;
      default: return;
    }
    event.preventDefault();
    moveCorner(index, point);
  };

  const corners = quad.map(({ x, y }) => `${x * 100},${y * 100}`).join(' ');
  return <div className="scan-corner-preview">
    <div className="scan-corner-photo" ref={image}
      style={{ width: `${Math.min(1, width / height) * 100}%`, height: `${Math.min(1, height / width) * 100}%` }}>
      <img src={src} alt={tr('Foto dokumen dengan penanda di tiap sudut', 'Document photo with adjustable corner markers')} draggable={false} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={`M0 0H100V100H0Z M${corners}Z`} fillRule="evenodd" />
        <polygon points={corners} vectorEffect="non-scaling-stroke" />
      </svg>
      {quad.map((point, index) => <button key={cornerLabels[index]} type="button" className="scan-corner-handle"
        aria-label={cornerLabels[index]} aria-describedby={controlsId} disabled={disabled} autoFocus={index === 0}
        style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
        onPointerDown={(event) => startDrag(event, point)}
        onPointerMove={(event) => moveDrag(event, index)}
        onLostPointerCapture={() => { drag.current = null; }}
        onKeyDown={(event) => moveWithKeyboard(event, index)} />)}
    </div>
  </div>;
}
