import { PrivacyContent } from './Privacy';
import { Link } from 'react-router-dom';
import { AppIcon } from '../components/AppIcon';
import { AppToolIcon } from '../components/AppToolIcon';
import { guides } from '../components/ToolGuide';
import { tr } from '../lib/i18n';
import { tools } from '../tools/registry';
import { LIBS } from './Credits';

export function AppDocs() {
  return <article className="app-info">
    <h1>{tr('Panduan PrivaPDF', 'PrivaPDF guide')}</h1>
    {tools.filter((tool) => guides[tool.id]).map(({ id, label }) =>
      <details key={id}>
        <summary><AppToolIcon id={id} />{label}<AppIcon name="next" /></summary>
        <ol>{guides[id].steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <p>{guides[id].detail}</p>
        <Link className="app-inline" to={`/tools/${id}`}>{tr('Buka alat', 'Open tool')}<AppIcon name="arrow" /></Link>
      </details>)}
    <Link className="app-inline" to="/tools">{tr('Lihat semua alat', 'Browse all tools')}<AppIcon name="arrow" /></Link>
  </article>;
}

export function AppPrivacy() {
  return <article className="app-info">
    <h1>{tr('Privasi dan penyimpanan', 'Privacy and storage')}</h1>
    <PrivacyContent />
  </article>;
}

export function AppCredits() {
  return <article className="app-info">
    <h1>{tr('Kredit dan lisensi', 'Credits and licenses')}</h1>
    <section>
      <h2>PrivaPDF</h2>
      <p>{tr('Dibuat oleh', 'Made by')} <a href="https://github.com/wannet2213">wannet2213</a> · AGPL-3.0-or-later</p>
      <a className="app-inline" href="https://github.com/wannet2213/privapdf">{tr('Kode sumber', 'Source code')}<AppIcon name="arrow" /></a>
    </section>
    <section>
      <h2>{tr('Proyek sumber terbuka', 'Open source projects')}</h2>
      {LIBS.map(([name, url, license, role]) => <a key={name} href={url} className="app-library">
        <div><strong>{name}</strong><small>{tr(...role)}</small></div><span>{license}</span>
      </a>)}
    </section>
  </article>;
}
