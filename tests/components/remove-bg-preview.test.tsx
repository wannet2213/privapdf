import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { RemoveBgPanel } from '../../src/components/RemoveBgPanel';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('allows solid background downloads only after the current canvas has been painted', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('createImageBitmap', async () => ({ width: 12, height: 16, close() {} }));
  vi.stubGlobal('OffscreenCanvas', class {
    width = 12;
    height = 16;
    getContext() {
      return { drawImage() {}, getImageData: () => ({ width: 12, height: 16, data: new Uint8ClampedArray(12 * 16 * 4) }) };
    }
  });
  vi.stubGlobal('ImageData', class {});
  const paint = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ putImageData: paint } as unknown as CanvasRenderingContext2D);
  const container = document.createElement('div');
  const root = createRoot(container);
  try {
    await act(async () => root.render(<RemoveBgPanel bytes={new ArrayBuffer(1)} busy={false} onProcess={vi.fn()} />));
    const tabs = container.querySelectorAll<HTMLButtonElement>('[role=tab]');
    const download = () => container.querySelector<HTMLButtonElement>('button.primary')!;
    act(() => tabs[1].click());
    expect(download().disabled).toBe(true);
    act(() => { vi.advanceTimersByTime(150); });
    expect(paint).toHaveBeenCalledOnce();
    expect(container.querySelector('canvas')).toMatchObject({ width: 12, height: 16 });
    expect(download().disabled).toBe(false);

    const mode = container.querySelector<HTMLSelectElement>('#rb-mode')!;
    act(() => { mode.value = 'global'; mode.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(download().disabled).toBe(true);
    act(() => { vi.advanceTimersByTime(150); });
    expect(download().disabled).toBe(false);
    act(() => tabs[0].click());
    act(() => tabs[1].click());
    expect(download().disabled).toBe(true);
    act(() => { vi.advanceTimersByTime(150); });
    expect(paint).toHaveBeenCalledTimes(3);
    expect(download().disabled).toBe(false);
  } finally {
    act(() => root.unmount());
  }
});
