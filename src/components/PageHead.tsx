import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getSeo } from '../lib/seo';

export function PageHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, canonical, alternates, meta, structuredData } = getSeo(pathname);
    document.title = title;
    document.head.querySelectorAll('[data-page-seo]').forEach((tag) => tag.remove());

    const headTag = (name: string, attributes: Record<string, string>) => {
      const tag = document.createElement(name);
      tag.dataset.pageSeo = '';
      for (const [key, value] of Object.entries(attributes)) tag.setAttribute(key, value);
      document.head.append(tag);
      return tag;
    };

    for (const [key, content] of Object.entries(meta)) {
      headTag('meta', { [key.startsWith('og:') ? 'property' : 'name']: key, content });
    }
    if (canonical) headTag('link', { rel: 'canonical', href: canonical });
    for (const [hreflang, href] of Object.entries(alternates || {})) {
      headTag('link', { rel: 'alternate', hreflang, href });
    }
    if (structuredData) {
      headTag('script', { type: 'application/ld+json' }).textContent = JSON.stringify(structuredData);
    }
  }, [pathname]);

  return null;
}
