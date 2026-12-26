import { useRef } from 'react';
import { tr } from '../lib/i18n';
import { AppIcon } from './AppIcon';

type ToolSearchProps = {
  value: string;
  onChange: (query: string) => void;
  className: string;
};

export function ToolSearch({ value, onChange, className }: ToolSearchProps) {
  const input = useRef<HTMLInputElement>(null);
  return <div className={`tool-search ${className}`}>
    <AppIcon name="search" />
    <input ref={input} type="search" aria-label={tr('Cari alat', 'Search tools')}
      placeholder={tr('Cari alat…', 'Search tools…')} value={value} onChange={(event) => onChange(event.target.value)} />
    {value && <button type="button" aria-label={tr('Hapus pencarian', 'Clear search')} onClick={() => {
      onChange('');
      input.current?.focus();
    }}><AppIcon name="close" /></button>}
  </div>;
}
