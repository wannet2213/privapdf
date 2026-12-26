import { localizedPath, pageLanguage, pagePath } from './page-language';

export type View = 'app' | 'web';
export const viewKey = 'privapdf.defaultView';

export function defaultView(): View {
  try {
    return localStorage.getItem(viewKey) === 'web' ? 'web' : 'app';
  } catch {
    return 'app';
  }
}

export function viewPath(path: string, view?: View) {
  if (!view) return path;
  return path === '/' ? `/${view}` : `/${view}${path}`;
}

// A link with an explicit view always wins over the browser preference.
export function resolveView(pathname: string, preference: View) {
  const prefix = pagePath(pathname).split('/')[1];
  const explicit = prefix === 'app' || prefix === 'web' ? prefix : undefined;
  return {
    view: explicit ?? preference,
    basename: localizedPath(viewPath('/', explicit), pageLanguage(pathname)),
  };
}
