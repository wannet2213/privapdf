import { Link, Outlet, useLocation } from 'react-router-dom';
import { lang, tr } from '../lib/i18n';
import { localizedPath } from '../lib/page-language';
import { viewPath } from '../lib/app-path';
import { ViewMenu } from './ViewMenu';

export function Layout() {
  const { pathname, search, hash } = useLocation();
  const otherLanguage = lang === 'id' ? 'en' : 'id';
  return <>
    <header className="web-header">
      <Link to="/" className="brand">priva<span>PDF</span></Link>
      <nav>
        <Link to="/tools">{tr('Alat PDF', 'PDF Tools')}</Link>
        <Link to="/privacy">{tr('Privasi', 'Privacy')}</Link>
        <Link to="/docs">{tr('Panduan', 'Guide')}</Link>
      </nav>
      <div className="local-pill"><i /> {tr('100% lokal', '100% local')}</div>
      <ViewMenu view="web" />
    </header>
    <main><Outlet /></main>
    <footer>
      <span>{tr('Dokumen tidak pernah meninggalkan perangkat.', 'Documents never leave your device.')}</span>
      <span>
        {tr('Dibuat oleh', 'Made by')} <a href="https://github.com/wannet2213" target="_blank" rel="noreferrer">wannet2213</a>
        {' · '}<Link to="/credits">{tr('Kredit', 'Credits')}</Link>
        {' · '}<a href={localizedPath(viewPath(pathname, 'web'), otherLanguage) + search + hash} hrefLang={otherLanguage} lang={otherLanguage}>
          {tr('English', 'Bahasa Indonesia')}
        </a>
      </span>
    </footer>
  </>;
}
