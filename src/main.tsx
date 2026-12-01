import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { lang } from './lib/i18n';

document.documentElement.lang = lang;
const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
const path = window.location.pathname.replace(/\/+$/, '') || '/';
if (root.dataset.prerenderedPath === path) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
