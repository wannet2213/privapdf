import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { defaultView, viewKey, viewPath, type View } from '../lib/app-path';
import { lang, saveLanguage, tr } from '../lib/i18n';
import { localizedPath } from '../lib/page-language';
import { AppIcon } from './AppIcon';

export function LanguageLink({ view, icon }: { view: View; icon?: boolean }) {
  const { pathname, search, hash } = useLocation();
  const target = lang === 'id' ? 'en' : 'id';
  const path = pathname.replace(/\/+$/, '') || '/';
  const href = localizedPath(viewPath(path, view), target) + search + hash;

  return <a href={href} hrefLang={target} lang={target} onClick={event => {
    const link = event.currentTarget;
    if (!saveLanguage(target) && target === 'id') {
      // Without storage, make Indonesian explicit just as /en is for English.
      const url = new URL(link.href);
      url.searchParams.set('lang', 'id');
      link.href = url.href;
    }
    // A same-page fragment link would only scroll, leaving the old language on screen.
    if (link.href === window.location.href) {
      event.preventDefault();
      window.location.reload();
    }
  }}>
    {icon && <AppIcon name="globe" />}{target === 'en' ? 'English' : 'Bahasa Indonesia'}
  </a>;
}

export function ViewMenu({ view }: { view: View }) {
  const { pathname, search, hash } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  const [preference, setPreference] = useState<View>('app');
  const [message, setMessage] = useState('');
  const app = view === 'app';
  const path = pathname.replace(/\/+$/, '') || '/';
  const switchUrl = localizedPath(viewPath(path, app ? 'web' : 'app'), lang) + search + hash;

  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname, search, hash]);

  useEffect(() => {
    function dismiss(event: Event) {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    }
    function refresh() {
      setPreference(defaultView());
      setMessage('');
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  function save(next: View) {
    try {
      localStorage.setItem(viewKey, next);
      setPreference(next);
      setMessage(tr('Tersimpan di browser ini.', 'Saved in this browser.'));
    } catch {
      setMessage(tr('Browser tidak bisa menyimpan pilihanmu.', 'Your browser couldn\'t save this preference.'));
    }
  }

  return <details className="view-menu" ref={menu} onKeyDown={(event) => {
    if (event.key === 'Escape') {
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }
  }}>
    <summary aria-label={tr('Tampilan dan bahasa', 'View and language')}>
      <AppIcon name="more" />
    </summary>
    <div className="view-options" onClick={(event) => {
      if ((event.target as Element).closest('a') && menu.current) menu.current.open = false;
    }}>
      <a href={switchUrl} className="view-switch">
        <AppIcon name={app ? 'web' : 'grid'} />
        {app ? tr('Beralih ke web klasik', 'Switch to classic web') : tr('Beralih ke tampilan aplikasi', 'Switch to app view')}
        <AppIcon name="arrow" />
      </a>
      <fieldset>
        <legend>{tr('Tampilan bawaan', 'Default view')}</legend>
        <div className="view-choice">
          <label><input type="radio" name="default-view" checked={preference === 'app'}
            onChange={() => save('app')} />{tr('Aplikasi', 'App')}</label>
          <label><input type="radio" name="default-view" checked={preference === 'web'}
            onChange={() => save('web')} />{tr('Web klasik', 'Classic web')}</label>
        </div>
        <small role="status">{message || tr('Pilihan ini berlaku saat kamu membuka PrivaPDF di browser ini.', 'PrivaPDF will open in this view in this browser.')}</small>
      </fieldset>
      <LanguageLink view={view} icon />
      <Link to="/privacy"><AppIcon name="shield" />{tr('Privasi', 'Privacy')}</Link>
      <Link to="/credits"><AppIcon name="info" />{tr('Kredit dan lisensi', 'Credits and licenses')}</Link>
    </div>
  </details>;
}
