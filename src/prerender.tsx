import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { lang } from './lib/i18n';
import { localizedPath } from './lib/page-language';
import { getSeo, pagePaths, siteOrigin } from './lib/seo';
import { viewPath, type View } from './lib/app-path';

const dist = 'dist';
const template = readFileSync(0, 'utf8');
const root = '<div id="root"></div>';
if (!template.includes(root)) throw new Error('Elemen root kosong tidak ditemukan pada template Vite.');

const siteUrl = new URL(siteOrigin);
if (!['https:', 'http:'].includes(siteUrl.protocol) || siteUrl.href !== `${siteUrl.origin}/`) {
  throw new Error('VITE_SITE_URL harus berisi origin situs, tanpa path, query, atau fragmen.');
}

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]!);

function renderPage(path: string, prefix?: View) {
  const view = prefix ?? 'app';
  const basename = localizedPath(viewPath('/', prefix), lang);
  const location = localizedPath(viewPath(path, prefix), lang);
  const { title, canonical, alternates, meta, structuredData } = getSeo(path);
  const tags = [`<title>${escape(title)}</title>`];
  for (const [key, value] of Object.entries(meta)) {
    const attribute = key.startsWith('og:') ? 'property' : 'name';
    tags.push(`<meta data-page-seo ${attribute}="${escape(key)}" content="${escape(value)}">`);
  }
  if (canonical) {
    tags.push(`<link data-page-seo rel="canonical" href="${escape(canonical)}">`);
  }
  for (const [hreflang, href] of Object.entries(alternates || {})) {
    tags.push(`<link data-page-seo rel="alternate" hreflang="${hreflang}" href="${escape(href)}">`);
  }
  if (structuredData) {
    const json = JSON.stringify(structuredData).replaceAll('<', '\\u003c');
    tags.push(`<script data-page-seo type="application/ld+json">${json}</script>`);
  }

  const markup = renderToString(<StaticRouter basename={basename} location={location}><AppRoutes appMode={view === 'app'} /></StaticRouter>);
  const html = template
    .replace('/manifest.webmanifest', lang === 'en' ? '/manifest.en.webmanifest' : '/manifest.webmanifest')
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
    .replace(/<title>.*?<\/title>/, () => tags.join('\n'))
    .replace(root, () => `<div id="root" data-prerendered-path="${escape(location)}" data-view="${view}">${markup}</div>`);
  const file = join(dist, location === '/' ? 'index.html' : `${location.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

for (const path of [...pagePaths, '/404']) {
  renderPage(path);
  renderPage(path, 'app');
  renderPage(path, 'web');
}

if (lang === 'id') {
  const entries = pagePaths.flatMap((path) => (['id', 'en'] as const).map((language) => {
    const url = new URL(localizedPath(path, language), siteOrigin).href;
    return `  <url><loc>${escape(url)}</loc></url>`;
  }));
  writeFileSync(join(dist, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'));
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl.origin}/sitemap.xml\n`);
}
