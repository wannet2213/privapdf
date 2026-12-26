import { Link } from 'react-router-dom'; import { WebToolList } from './Tools'; import { tr } from '../lib/i18n';

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 15.5V5" /><path d="m7.5 9.5 4.5-4.5 4.5 4.5" /><path d="M4 16.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-2.5" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);

export function Home(){return <div className="home"><section className="hero"><div className="eyebrow">{tr('Diproses di perangkatmu', 'Processed on your device')}</div><h1>{tr('Alat PDF gratis','Free PDF tools')}<br/><em>{tr('tanpa unggah file','without uploads')}</em></h1><p>{tr('Gabungkan, pisahkan, kompres, atau tanda tangani PDF langsung di browser. Kamu bisa mulai tanpa membuat akun.','Merge, split, compress, or sign PDFs in your browser. You don\'t need an account.')}</p><Link className="drop" to="/tools"><strong className="drop-icon" aria-hidden="true"><UploadIcon/></strong><span>{tr('Pilih alat untuk mulai','Choose a tool to get started')}</span><small>{tr('Setelah itu, pilih file dari perangkatmu.','Then choose a file on your device.')}</small></Link><div className="proof"><span><CheckIcon/> {tr('File tetap di perangkatmu', 'Files stay on your device')}</span><span><CheckIcon/> {tr('Tanpa pelacakan aktivitas', 'No activity tracking')}</span></div></section><section className="tools"><h2 className="section-label">{tr('Alat PDF dan gambar', 'PDF and image tools')}</h2><WebToolList home /></section></div>}
