export type Language = 'id' | 'en';

export function pageLanguage(path: string): Language {
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'id';
}

export function pagePath(path: string) {
  const clean = path.replace(/\/+$/, '') || '/';
  return pageLanguage(clean) === 'en' ? clean.slice(3) || '/' : clean;
}

export function localizedPath(path: string, language: Language) {
  return language === 'en' ? '/en' + (path === '/' ? '' : path) : path;
}
