import { pageLanguage, type Language } from './page-language';

function getLanguage(): Language {
  if (typeof window !== 'undefined') return pageLanguage(window.location.pathname);
  const selected = import.meta.env.SSR
    ? process.env.PRIVAPDF_RENDER_LANGUAGE
    : (globalThis as { name?: string }).name;
  if (selected === 'en' || selected === 'id') return selected;
  return /^(id|in)\b/i.test(globalThis.navigator?.language ?? '') ? 'id' : 'en';
}

export const lang = getLanguage();
export const locale = lang === 'id' ? 'id-ID' : 'en-US';
export const tr = <T>(id: T, en: T): T => (lang === 'id' ? id : en);
