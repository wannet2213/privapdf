import Papa from 'papaparse';
import { tr } from '../lib/i18n';
import { MAX_TOTAL_SIZE } from '../lib/validation';

function decode(input: ArrayBuffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(input);
  } catch {
    // CSV dari Excel versi lama sering memakai Windows-1252.
    return new TextDecoder('windows-1252').decode(input);
  }
}

// Nilai CSV hanya boleh menjadi teks di dalam sel, termasuk rumus dan tag HTML.
function cellText(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/\r\n?|\n/g, '<br>');
}

/** Impor CSV langsung di Calc WASM bisa menghasilkan lembar kosong. Gunakan tabel Writer. */
export function csvToHtml(input: ArrayBuffer): Uint8Array<ArrayBuffer> {
  const text = decode(input);
  const separator = /^sep=([,;\t|])(?:\r\n?|\n)/i.exec(text);
  const { data: rows, errors } = Papa.parse<string[]>(text.slice(separator?.[0].length ?? 0), {
    delimiter: separator?.[1] ?? '',
    delimitersToGuess: [',', ';', '\t', '|'],
    skipEmptyLines: true,
  });
  // File satu kolom tidak memiliki pemisah dan tetap bisa dibaca.
  if (errors.some(error => error.code !== 'UndetectableDelimiter')) {
    throw new Error(tr('CSV tidak bisa dibaca. Periksa tanda kutip di setiap kolom.',
      'We couldn’t read the CSV. Check the quotation marks in each column.'));
  }
  if (!rows.some(row => row.some(value => value.trim()))) {
    throw new Error(tr('CSV ini tidak berisi data. Pilih file lain.', 'This CSV has no data. Choose another file.'));
  }

  const html = ['<!doctype html><html><head><meta charset="utf-8">',
    '<style>th,td { font-family: Arial, sans-serif; font-size: 11pt; text-align: left; }</style></head><body>'];
  const columns = rows.reduce((max, row) => Math.max(max, row.length), 0);
  // Pisahkan tabel yang lebar agar kolom tetap terbaca. Ulangi kolom pertama sebagai acuan.
  const groupSize = 7;
  const groups = Math.max(1, Math.ceil((columns - 1) / groupSize));
  let length = 0;
  for (let group = 0; group < groups; group++) {
    const start = 1 + group * groupSize;
    const end = Math.min(columns, start + groupSize);
    html.push('<table border="1" cellpadding="5" cellspacing="0" width="100%">');
    rows.forEach((row, index) => {
      const tag = index === 0 ? 'th' : 'td';
      const cells = [row[0]];
      for (let col = start; col < end; col++) cells.push(row[col] ?? '');
      const content = cells.map(value => `<${tag}>${cellText(value)}</${tag}>`).join('');
      const line = index === 0 ? `<thead><tr bgcolor="#e4ecf5">${content}</tr></thead><tbody>` : `<tr>${content}</tr>`;
      // Satu baris yang sangat lebar bisa memperbesar seluruh tabel saat mengisi sel kosong.
      length += line.length;
      if (length > MAX_TOTAL_SIZE) {
        throw new Error(tr('Tabel terlalu besar. Bagi CSV menjadi beberapa file.', 'This table is too large. Split the CSV into smaller files.'));
      }
      html.push(line);
    });
    html.push('</tbody></table>');
  }
  html.push('</body></html>');
  return new TextEncoder().encode(html.join(''));
}
