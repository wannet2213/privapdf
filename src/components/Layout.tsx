import { Link, Outlet } from 'react-router-dom';
import { tr } from '../lib/i18n';
import { LanguageLink, ViewMenu } from './ViewMenu';

export function Layout() {
  return <>
    <header className="web-header">
      <Link to="/" className="brand">Priva<span>PDF</span></Link>
      <nav>
        <Link to="/tools">{tr('Alat PDF', 'PDF tools')}</Link>
        <Link to="/privacy">{tr('Privasi', 'Privacy')}</Link>
        <Link to="/docs">{tr('Panduan', 'Guide')}</Link>
      </nav>
      <div className="local-pill"><i /> {tr('100% lokal', '100% local')}</div>
      <ViewMenu view="web" />
    </header>
    <main><Outlet /></main>
    <footer>
      <span>{tr('File kamu tetap di perangkatmu.', 'Your files stay on your device.')}</span>
      <span>
        {tr('Dibuat oleh', 'Made by')} <a href="https://github.com/wannet2213" target="_blank" rel="noreferrer">wannet2213</a>
        {' · '}<Link to="/credits">{tr('Kredit', 'Credits')}</Link>
        {' · '}<LanguageLink view="web" />
      </span>
    </footer>
  </>;
}
