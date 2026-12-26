import type { ReactElement } from 'react';

const icons = {
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3.6" />,
  edit: <path d="m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4" />,
  folder: <path d="M3 9V5a1 1 0 0 1 1-1h6l2 3h7a1 1 0 0 1 1 1v2H6L3 20V9Zm0 11h16l3-10h-3" />,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/></>,
  check: <path d="m5 12 5 5 9-10" />,
  next: <path d="m9 5 7 7-7 7" />,
  document: <><path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6m-6 4h5" /></>,
  home: <><path d="m3.5 10 8.5-6.5 8.5 6.5v10.5h-17zM9.5 20.5v-6h5v6" /></>,
  grid: <><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4" /><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4" /><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4" /><rect x="14" y="14" width="6.5" height="6.5" rx="1.4" /></>,
  guide: <path d="M12 5.5c-2.1-1.7-5.6-2.2-8.5-1v14c2.9-1.2 6.4-.7 8.5 1 2.1-1.7 5.6-2.2 8.5-1v-14c-2.9-1.2-6.4-.7-8.5 1Zm0 0v14" />,
  shield: <path d="M12 3.5 4.5 6v5.5c0 4.3 3 7 7.5 9 4.5-2 7.5-4.7 7.5-9V6L12 3.5Zm-3 8.5 2 2 4-4" />,
  web: <><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M4 9h16" /></>,
  arrow: <path d="M4.5 12h14m-5-5 5 5-5 5" />,
  back: <path d="M19.5 12h-14m5-5-5 5 5 5" />,
  search: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4.5 4.5" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
} satisfies Record<string, ReactElement>;

export function AppIcon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}
