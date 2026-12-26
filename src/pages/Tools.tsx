import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ToolIcon, TOOL_COLORS } from '../components/ToolIcon';
import { ToolSearch } from '../components/ToolSearch';
import { tr } from '../lib/i18n';
import { searchTools } from '../tools/registry';

export function WebToolList({ home = false }: { home?: boolean }) {
  const [query, setQuery] = useState('');
  const results = searchTools(query);

  return <>
    <ToolSearch className="web-search" value={query} onChange={setQuery} />
    <p className="web-search-status" role="status">
      {query.trim() && (results.length
        ? tr(`${results.length} alat ditemukan`, `${results.length} ${results.length === 1 ? 'tool' : 'tools'} found`)
        : tr('Alat tidak ditemukan. Coba kata kunci lain.', 'No tools found. Try another search.'))}
    </p>
    <div className={home ? 'tool-grid' : 'tool-list'}>
      {results.map((tool, index) => {
        const icon = <span className={home ? 'tool-card-icon' : 'row-icon'} style={{ color: TOOL_COLORS[tool.id] }}>
          <ToolIcon id={tool.id} />
        </span>;
        return <Link key={tool.id} to={`/tools/${tool.id}`}
          className={home ? `tool-card ${tool.capability === false ? 'muted' : ''}` : 'row'}>
          {icon}
          {home ? <>
            <b>{String(index + 1).padStart(2, '0')}</b>
            <h3>{tool.label}</h3>
            <p>{tool.description}</p>
          </> : <>
            <span>{tool.label}</span>
            <small>{tool.description}</small>
          </>}
        </Link>;
      })}
    </div>
  </>;
}

export function Tools() {
  return <div className="page tools-page">
    <div className="eyebrow">{tr('Semua alat', 'All tools')}</div>
    <h1>{tr('Alat PDF dan gambar', 'PDF and image tools')}<br /><em>{tr('tanpa unggah file', 'without uploads')}</em></h1>
    <WebToolList />
  </div>;
}
