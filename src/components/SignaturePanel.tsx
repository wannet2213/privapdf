import { useEffect, useState } from 'react';
import { locale, tr } from '../lib/i18n';
import type { SignatureResult } from '../engines/signatures';

const labels = {
  matches: tr('Tanda tangan cocok dengan isi file', 'Signature matches the file contents'),
  earlier: tr('Cocok untuk versi sebelumnya. Ada data tambahan setelah penandatanganan.', 'Matches an earlier revision. Data was added after signing.'),
  invalid: tr('Tanda tangan tidak cocok atau rentang data tidak valid.', 'Signature mismatch or invalid signed range.'),
  unknown: tr('Format, algoritma, atau sertifikat ini belum bisa diverifikasi.', 'Could not verify this format, algorithm, or certificate.'),
};
export function SignaturePanel({ bytes }: { bytes: ArrayBuffer }) {
  const [results, setResults] = useState<SignatureResult[]>();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    void import('../engines/signatures').then(m => m.verifySignatures(bytes)).then(value => {
      if (active) setResults(value);
    }).catch(() => { if (active) setError(tr('Pemeriksaan gagal. Gunakan HTTPS dan PDF yang tidak terkunci.', 'Check failed. Use HTTPS and an unlocked PDF.')); });
    return () => { active = false; };
  }, [bytes]);
  return <section className="pdf-inspect" role="status">
    {!results && <p>{error || tr('Memeriksa tanda tangan…', 'Checking signatures…')}</p>}
    {results?.length === 0 && <p>{tr('Tidak ditemukan tanda tangan digital. Gambar tanda tangan tidak memuat sertifikat.', 'No digital signature found. A signature image has no certificate.')}</p>}
    {results?.map((sig, i) => <article key={i}>
      <h3>{i+1}. {labels[sig.state]}</h3>
      {sig.subject && <dl>
        <div><dt>{tr('Subjek sertifikat','Certificate subject')}</dt><dd>{sig.subject}</dd></div>
        <div><dt>{tr('Penerbit','Issuer')}</dt><dd>{sig.issuer}</dd></div>
        <div><dt>{tr('Masa berlaku','Validity period')}</dt><dd>{sig.from?.toLocaleDateString(locale)} – {sig.to?.toLocaleDateString(locale)}</dd></div>
      </dl>}
    </article>)}
    <p className="split-hint">{tr('Pemeriksaan lokal ini hanya menguji kecocokan tanda tangan dengan data. Identitas penanda tangan, rantai kepercayaan, status pencabutan sertifikat, dan waktu penandatanganan belum diverifikasi.',
      'This local check only verifies the signature against the data. It does not confirm identity, certificate trust, revocation status, or signing time.')}</p>
  </section>;
}
