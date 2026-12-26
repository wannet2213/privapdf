import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { ViewMenu } from './ViewMenu';
import { tr } from '../lib/i18n';
import { AppIcon } from './AppIcon';
import { ToolIcon } from './ToolIcon';

const scanPath = '/tools/scan-document';

export function AppLayout() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const path = pathname.replace(/\/+$/, '') || '/';

  useEffect(() => {
    if (navigationType !== 'POP' && !hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, navigationType]);

  return <div className="app-mode">
    <a className="app-skip" href="#app-content">{tr('Langsung ke isi halaman', 'Skip to content')}</a>
    <header className="app-header">
      <Link to="/" className="app-brand"><i aria-hidden="true" />Priva<span>PDF</span></Link>
      <nav aria-label={tr('Navigasi aplikasi', 'App navigation')}>
        <NavLink to="/" end><AppIcon name="home" />{tr('Beranda', 'Home')}</NavLink>
        <NavLink to="/tools" end={path === scanPath}><AppIcon name="grid" />{tr('Semua alat', 'All tools')}</NavLink>
        <NavLink to={scanPath}><ToolIcon id="scan-document" />{tr('Pemindai', 'Scanner')}</NavLink>
        <NavLink to="/docs"><AppIcon name="guide" />{tr('Panduan', 'Guide')}</NavLink>
      </nav>
      <div className="app-actions">
        <Link className="app-local" to="/privacy"><AppIcon name="shield" />{tr('100% lokal', '100% local')}</Link>
        <ViewMenu view="app" />
      </div>
    </header>
    <main className="app-content" id="app-content" tabIndex={-1}><Outlet /></main>
  </div>;
}
