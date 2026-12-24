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

const isLoopback = /^(localhost|127\.0\.0\.1|\[?::1\]?)$/.test(window.location.hostname);
if (import.meta.env.PROD && !isLoopback && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
