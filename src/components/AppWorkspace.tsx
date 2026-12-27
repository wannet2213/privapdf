import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { tr } from '../lib/i18n';
import { MAX_FILE_SIZE, MAX_SESSION_FILES, MAX_TOTAL_SIZE } from '../lib/validation';
import { tools, type Tool } from '../tools/registry';
import { AppIcon } from './AppIcon';
import { AppToolIcon } from './AppToolIcon';
import { guides } from './ToolGuide';

function inputTypes(tool: Tool) {
  if (tool.id === 'attach-files') return tr('PDF dengan lampiran dalam format apa pun', 'PDF with attachments in any format');
  if (tool.id === 'office-to-pdf') return 'Word, Excel, PowerPoint, OpenDocument, RTF, CSV, HTML';
  return tool.accept?.split(',').filter((type) => type.startsWith('.')).map((type) => type.slice(1).toUpperCase()).join(', ');
}

export function AppWorkspace({ tool, children }: { tool: Tool; children: ReactNode }) {
  const guide = guides[tool.id];
  const scan = tool.id === 'scan-document';
  const multiple = scan || ['attach-files', 'merge', 'image-toolkit', 'image-watermark'].includes(tool.id);
  const related = guide?.related.map((id) => tools.find((item) => item.id === id)!);
  return <article className="app-workspace">
    <Link className="app-inline" to="/tools"><AppIcon name="back" />{tr('Semua alat', 'All tools')}</Link>
    <div className="app-title">
      <AppToolIcon id={tool.id} />
      <div><h1>{tool.label}</h1><p>{tool.description}</p></div>
    </div>
    <div className="app-desk">
      <div className="app-editor">{children}</div>
      <aside className="app-tips">
        {guide && <>
          <h2>{tr('Cara pakai', 'How to use this tool')}</h2>
          <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </>}
        <dl>
          <dt>{tr('Format yang didukung', 'Supported formats')}</dt>
          <dd>{inputTypes(tool)}</dd>
          <dt>{tr('Batas ukuran file', 'File size limit')}</dt>
          <dd>{tool.id === 'text-to-pdf' ? 1 : (tool.id === 'extract-attachments' ? MAX_TOTAL_SIZE : MAX_FILE_SIZE) / 1024 ** 2} MB per file
            {multiple && <><br />{MAX_SESSION_FILES} {tr('file', 'files')} · {MAX_TOTAL_SIZE / 1024 ** 2} MB total</>}
          </dd>
        </dl>
        <Link to="/privacy"><AppIcon name="shield" />{tr('Diproses di perangkatmu', 'Processed on your device')}</Link>
      </aside>
    </div>
    {related && <section className="app-related">
      <h2>{tr('Alat terkait', 'Related tools')}</h2>
      <div>{related.map(({ id, label }) => <Link key={id} to={`/tools/${id}`}>
        <AppToolIcon id={id} />{label}<AppIcon name="next" />
      </Link>)}</div>
    </section>}
  </article>;
}
