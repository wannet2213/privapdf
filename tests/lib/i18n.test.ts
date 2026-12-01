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
});
