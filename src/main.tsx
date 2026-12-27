import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './app-mode.css';
import { lang } from './lib/i18n';
import { defaultView, resolveView } from './lib/app-path';

const matchesLanguage = document.documentElement.lang === lang;
if (!matchesLanguage) {
  document.documentElement.lang = lang;
  document.querySelector('link[rel="manifest"]')?.setAttribute('href',
    lang === 'en' ? '/manifest.en.webmanifest' : '/manifest.webmanifest');
}
const root = document.getElementById('root')!;
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const { view, basename } = resolveView(path, defaultView());
const app = <StrictMode><App basename={basename} appMode={view === 'app'} /></StrictMode>;
// Static HTML has no query or fragment. Rebuild links that need either on first load.
const matchesPage = root.dataset.prerenderedPath === path && root.dataset.view === view;
if (matchesLanguage && matchesPage && !window.location.search && !window.location.hash) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}

const isLoopback = /^(localhost|127\.0\.0\.1|\[?::1\]?)$/.test(window.location.hostname);
if (import.meta.env.PROD && !isLoopback && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
