import { pageLanguage, type Language } from './page-language';

const languageKey = 'privapdf.language';

function browserLanguage(): Language {
  const browser = globalThis.navigator;
  const primary = browser?.language || browser?.languages?.[0] || '';
  return /^(id|in)(?:[-_]|$)/i.test(primary) ? 'id' : 'en';
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(languageKey, language);
    return true;
  } catch {
    return false;
  }
}

function getLanguage(): Language {
  if (typeof window !== 'undefined') {
    if (pageLanguage(window.location.pathname) === 'en') return 'en';
    if (new URLSearchParams(window.location.search).get('lang') === 'id') return 'id';
    try {
      const saved = localStorage.getItem(languageKey);
      if (saved === 'id' || saved === 'en') return saved;
    } catch {
      // The browser may block access to local storage.
    }
    return browserLanguage();
  }
  const selected = import.meta.env.SSR
    ? process.env.PRIVAPDF_RENDER_LANGUAGE
    : (globalThis as { name?: string }).name;
  if (selected === 'en' || selected === 'id') return selected;
  return browserLanguage();
}

export const lang = getLanguage();
export const locale = lang === 'id' ? 'id-ID' : 'en-US';
export const tr = <T>(id: T, en: T): T => (lang === 'id' ? id : en);
