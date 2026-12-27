import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber } from 'pdf-lib';
import { fromBER } from 'asn1js';
import { ContentInfo, SignedData, SignedDataVerifyError, type Certificate } from 'pkijs';
import { tr } from '../lib/i18n';

type State = 'matches' | 'earlier' | 'invalid' | 'unknown';
export type SignatureResult = { state: State; subject?: string; issuer?: string; from?: Date; to?: Date };
const key = PDFName.of;

function result(state: State, cert?: Certificate | null): SignatureResult {
  if (!cert) return { state };
  const describe = (name: Certificate['subject']) => name.typesAndValues.map(v => v.value.getValue()).join(', ');
  return { state, subject: describe(cert.subject), issuer: describe(cert.issuer),
    from: cert.notBefore.value, to: cert.notAfter.value };
}

async function verifyOne(bytes: ArrayBuffer, sig: PDFDict): Promise<SignatureResult> {
  const sub = sig.lookup(key('SubFilter'));
  if (sub !== key('adbe.pkcs7.detached') && sub !== key('ETSI.CAdES.detached')) return result('unknown');
  const ranges = sig.lookup(key('ByteRange'));
  const contents = sig.lookup(key('Contents'));
  if (!(ranges instanceof PDFArray) || ranges.size() !== 4 || !(contents instanceof PDFHexString)) return result('unknown');
  const parts = ranges.asArray().map(value => value instanceof PDFNumber ? value.asNumber() : NaN);
  const [start, left, right, length] = parts;
  if (!parts.every(Number.isSafeInteger) || start !== 0 || left <= 0 || right <= left || length <= 0 ||
      right + length > bytes.byteLength) return result('invalid');

  // Only the hex-encoded signature value itself may be excluded from the two signed ranges.
  const gap = new TextDecoder().decode(new Uint8Array(bytes, left, right-left));
  if (!/^<[0-9a-fA-F\s]+>$/.test(gap) || gap.replace(/\s/g, '') !== contents.toString()) return result('invalid');
  const encoded = contents.asBytes();
  const parsed = fromBER(encoded);
  if (parsed.offset < 0 || encoded.subarray(parsed.offset).some(byte => byte !== 0)) return result('unknown');
  const container = new ContentInfo({ schema: parsed.result });
  if (container.contentType !== ContentInfo.SIGNED_DATA) return result('unknown');
  const signed = new SignedData({ schema: container.content });
  if (signed.signerInfos.length !== 1 || signed.encapContentInfo.eContent ||
      signed.encapContentInfo.eContentType !== ContentInfo.DATA) return result('unknown');
  const data = new Uint8Array(left + length);
  data.set(new Uint8Array(bytes, 0, left));
  data.set(new Uint8Array(bytes, right, length), left);
  const check = await signed.verify({ signer: 0, data: data.buffer, extendedMode: true, checkChain: false });
  return result(check.signatureVerified !== true ? 'invalid' : right + length === bytes.byteLength ? 'matches' : 'earlier',
    check.signerCertificate);
}

export async function verifySignatures(bytes: ArrayBuffer) {
  if (!globalThis.crypto?.subtle) throw new Error(tr('Buka melalui HTTPS untuk memeriksa tanda tangan.', 'Open this page over HTTPS to check signatures.'));
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const signatures = new Set<PDFDict>();
  const visited = new Set<PDFDict>();
  const fields = doc.catalog.lookupMaybe(key('AcroForm'), PDFDict)?.lookupMaybe(key('Fields'), PDFArray);
  const pending = fields?.asArray() ?? [];
  while (pending.length) {
    const field = doc.context.lookup(pending.pop());
    if (!(field instanceof PDFDict) || visited.has(field)) continue;
    visited.add(field);
    const value = field.lookup(key('V'));
    if (value instanceof PDFDict && (field.lookup(key('FT')) === key('Sig') || value.has(key('ByteRange')))) signatures.add(value);
    const children = field.lookupMaybe(key('Kids'), PDFArray);
    if (children) for (const child of children.asArray()) pending.push(child);
  }
  const cert = doc.catalog.lookupMaybe(key('Perms'), PDFDict)?.lookupMaybe(key('DocMDP'), PDFDict);
  if (cert) signatures.add(cert);
  const results: SignatureResult[] = [];
  for (const signature of signatures) {
    try { results.push(await verifyOne(bytes, signature)); }
    catch (e) {
      const mismatch = e instanceof SignedDataVerifyError && e.message.includes("Message digest doesn't match");
      results.push(result(mismatch ? 'invalid' : 'unknown', e instanceof SignedDataVerifyError ? e.signerCertificate : null));
    }
  }
  return results;
}
