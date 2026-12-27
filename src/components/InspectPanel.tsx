import { useEffect, useState } from 'react';
import type { PdfInfo } from '../engines/inspect';
import { runJob } from '../engine/engine-client';
import { uid } from '../lib/uid';
import { tr } from '../lib/i18n';

const yesNo = (value: boolean) => value ? tr('Ya', 'Yes') : tr('Tidak', 'No');

export function InspectPanel({ bytes }: { bytes: ArrayBuffer }) {
  const [info, setInfo] = useState<PdfInfo>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    void runJob({ operation: 'pdf-info', inputs: [bytes], jobId: uid() }, () => {})
      .then(([output]) => { if (active) setInfo(JSON.parse(new TextDecoder().decode(output))); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [bytes]);
  if (!info) return <p role="status">{error ? tr('Struktur PDF tidak bisa dibaca.', 'Could not read the PDF structure.') : tr('Memeriksa PDF…', 'Inspecting PDF…')}</p>;
  return <section className="pdf-inspect">
    <dl>
      <div><dt>{tr('Versi', 'Version')}</dt><dd>PDF {info.version}</dd></div>
      <div><dt>{tr('Enkripsi', 'Encryption')}</dt><dd>{yesNo(info.encrypted)}</dd></div>
      {!info.encrypted && <>
        <div><dt>{tr('Jumlah halaman', 'Pages')}</dt><dd>{info.pages.length}</dd></div>
        <div><dt>{tr('Objek tidak langsung', 'Indirect objects')}</dt><dd>{info.objects}</dd></div>
        <div><dt>{tr('Lampiran', 'Attachments')}</dt><dd>{yesNo(info.attachments)}</dd></div>
      </>}
    </dl>
    {info.encrypted ? <p>{tr('PDF ini terenkripsi. Buka proteksinya untuk melihat rincian lain.', 'This PDF is encrypted. Unlock it to inspect the remaining details.')}</p> : <>
      <h3>{tr('Ukuran halaman', 'Page sizes')}</h3>
      <div className="inspect-list"><table>
        <thead><tr><th>#</th><th>{tr('Kertas', 'Paper')}</th><th>mm</th><th>{tr('Rotasi', 'Rotation')}</th></tr></thead>
        <tbody>{info.pages.map((page, i) => <tr key={i}><td>{i + 1}</td><td>{page.paper}</td>
          <td>{page.width} × {page.height}</td><td>{page.rotation}°</td></tr>)}</tbody>
      </table></div>
      <h3>{tr('Font', 'Fonts')} ({info.fonts.length})</h3>
      {info.fonts.length ? <div className="inspect-list"><table>
        <thead><tr><th>{tr('Nama', 'Name')}</th><th>{tr('Jenis', 'Type')}</th><th>{tr('Tertanam', 'Embedded')}</th></tr></thead>
        <tbody>{info.fonts.map((font, i) => <tr key={i}><td>{font.name}</td><td>{font.type}</td><td>{yesNo(font.embedded)}</td></tr>)}</tbody>
      </table></div> : <p>{tr('Tidak ada font yang ditemukan.', 'No fonts found.')}</p>}
    </>}
  </section>;
}
