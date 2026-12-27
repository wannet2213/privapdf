import { afterEach, describe, expect, it, vi } from 'vitest';

const load = async (path: string) => {
  window.history.replaceState(null, '', path);
  vi.resetModules();
  return import('../../src/lib/i18n');
};

describe('i18n', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('memakai bahasa Indonesia pada rute utama untuk browser id-ID', async () => {
    for (const path of ['/', '/tools/merge', '/tools?lang=en']) {
      const { lang, tr } = await load(path);
      expect(lang).toBe('id');
      expect(tr('Halo', 'Hello')).toBe('Halo');
    }
  });

  it.each([
    ['id', 'id'], ['id-ID', 'id'], ['in-ID', 'id'], ['en-US', 'en'],
    ['ms-MY', 'en'], ['ja-JP', 'en'], ['fr-FR', 'en'], ['idk', 'en'],
  ])('mengikuti bahasa utama browser %s di kedua tampilan', async (language, expected) => {
    vi.stubGlobal('navigator', { language, languages: [language, 'id-ID'] });
    for (const path of ['/', '/app/tools', '/web/tools/merge']) {
      expect((await load(path)).lang).toBe(expected);
    }
    expect(localStorage.length).toBe(0);
  });

  it('memeriksa bahasa pertama jika navigator.language kosong, lalu memakai Inggris jika tidak diketahui', async () => {
    vi.stubGlobal('navigator', { languages: ['id-ID', 'en'] });
    expect((await load('/')).lang).toBe('id');
    vi.stubGlobal('navigator', {});
    expect((await load('/')).lang).toBe('en');
  });

  it('tetap membuka /en dan subrutennya dalam bahasa Inggris', async () => {
    for (const path of ['/en', '/en/', '/en/tools/merge']) {
      const { lang, tr } = await load(path);
      expect(lang).toBe('en');
      expect(tr('Halo', 'Hello')).toBe('Hello');
    }
    expect((await load('/english')).lang).toBe('id');
  });

  it('mengingat pilihan manual di kedua tampilan tanpa mengubahnya saat membuka /en', async () => {
    vi.stubGlobal('navigator', { language: 'de-DE' });
    const { saveLanguage } = await load('/');
    saveLanguage('id');
    expect((await load('/app')).lang).toBe('id');
    expect((await load('/en/web')).lang).toBe('en');
    expect((await load('/web/tools')).lang).toBe('id');
    saveLanguage('en');
    vi.stubGlobal('navigator', { language: 'id-ID' });
    expect((await load('/')).lang).toBe('en');
  });

  it('tetap bisa memilih bahasa jika browser memblokir penyimpanan', async () => {
    vi.stubGlobal('navigator', { language: 'ja-JP' });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error(); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error(); });
    const { lang, saveLanguage } = await load('/');
    expect(lang).toBe('en');
    expect(saveLanguage('id')).toBe(false);
    expect((await load('/web/tools?q=pdf&lang=id#hasil')).lang).toBe('id');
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
