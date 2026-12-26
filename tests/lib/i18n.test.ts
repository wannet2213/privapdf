import { afterEach, describe, expect, it, vi } from 'vitest';

const load = async (path: string) => {
  window.history.replaceState(null, '', path);
  vi.resetModules();
  return import('../../src/lib/i18n');
};

describe('i18n', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('memakai bahasa Indonesia pada rute utama', async () => {
    for (const path of ['/', '/tools/merge', '/tools?lang=en']) {
      const { lang, tr } = await load(path);
      expect(lang).toBe('id');
      expect(tr('Halo', 'Hello')).toBe('Halo');
    }
  });

  it('memakai bahasa Inggris hanya pada /en dan subrutennya', async () => {
    for (const path of ['/en', '/en/', '/en/tools/merge']) {
      const { lang, tr } = await load(path);
      expect(lang).toBe('en');
      expect(tr('Halo', 'Hello')).toBe('Hello');
    }
    expect((await load('/english')).lang).toBe('id');
  });

  it.each(['/app/tools', '/en/app/tools', '/web/tools', '/en/web/tools'])('mencari alat dalam kedua bahasa di %s', async (path) => {
    const { lang } = await load(path);
    const { searchTools, tools } = await import('../../src/tools/registry');
    expect(searchTools('gabung PDF')[0].label).toBe(lang === 'id' ? 'Gabungkan PDF' : 'Merge PDF');
    for (const [query, id] of [
      ['beri password', 'protect'], ['hapus password', 'unlock'], ['flatten', 'flatten'],
      ['toolkit gambar', 'image-toolkit'], ['OCR PDF hasil scan', 'ocr'], ['urutkan ulang', 'reorder-pages'],
      ['ambil file', 'extract-attachments'], ['attach files', 'attach-files'],
      ['merge PDF', 'merge'], ['tanda tangan', 'sign'], ['remove background', 'remove-bg'],
      ['hapus latar', 'remove-bg'], ['buka proteksi', 'unlock'], ['shrink', 'compress'],
      ['perkecil ukuran', 'compress'], ['PUTAR  pages', 'rotate'],
      ['gambar ke PDF', 'image-to-pdf'], ['PDF to image', 'pdf-to-image'],
    ]) {
      expect(searchTools(query)[0]?.id, query).toBe(id);
    }
    for (const query of ['attachment', 'lampiran']) {
      expect(searchTools(query).map(tool => tool.id)).toEqual(expect.arrayContaining(['attach-files', 'extract-attachments']));
    }
    expect(searchTools('gabung', ['split'])).toEqual([]);
    expect(searchTools('  ')).toEqual(tools);
  });
});
