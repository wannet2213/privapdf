import { describe, expect, it } from 'vitest';
import { csvToHtml } from '../../src/engines/csv-table';

function tables(text: string) {
  const bytes = csvToHtml(new TextEncoder().encode(text).buffer);
  const doc = new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'text/html');
  return Array.from(doc.querySelectorAll('table'));
}

function cells(row: HTMLTableRowElement) {
  return Array.from(row.cells, cell => cell.textContent);
}

describe('tabel CSV untuk Office ke PDF', () => {
  it('mempertahankan judul dan data contoh yang semula menghasilkan PDF kosong', () => {
    const [table] = tables('Title,Total\nPrivaPDF,12345\n');
    expect(cells(table.tHead!.rows[0])).toEqual(['Title', 'Total']);
    expect(cells(table.tBodies[0].rows[0])).toEqual(['PrivaPDF', '12345']);
  });

  it('membaca pemisah titik koma, BOM, angka lokal, dan tanda kutip ganda', () => {
    const [table] = tables('\uFEFFKode;Barang;Harga\r\n0012;"Kopi, ""A""";1250,25\r\n');
    expect(cells(table.rows[1])).toEqual(['0012', 'Kopi, "A"', '1250,25']);
  });

  it('mengikuti sep= dari Excel dan mempertahankan baris baru di dalam sel', () => {
    const [table] = tables('sep=;\r\nNama;Lokasi\r\nSari;"Jakarta; Timur\r\nLantai 2"');
    expect(table.rows.length).toBe(2);
    expect(table.rows[1].cells[1].innerHTML).toBe('Jakarta; Timur<br>Lantai 2');
  });

  it('memperlakukan rumus dan markup sebagai teks biasa', () => {
    const [table] = tables('A\tB\n=2+3\t<img src=x> & <b>café</b>');
    expect(cells(table.rows[1])).toEqual(['=2+3', '<img src=x> & <b>café</b>']);
    expect(table.querySelector('img,b')).toBeNull();
  });

  it('menerima satu kolom serta mengisi sel yang tidak ada tanpa menggeser data', () => {
    expect(cells(tables('Nama\nSari')[0].rows[1])).toEqual(['Sari']);
    const [table] = tables('A,B,C\n1,,3\n4,5');
    expect(cells(table.rows[1])).toEqual(['1', '', '3']);
    expect(cells(table.rows[2])).toEqual(['4', '5', '']);
  });

  it('menyertakan kolom terakhir dan identitas baris di tabel lanjutan', () => {
    const [first, second] = tables('ID,A,B,C,D,E,F,G,H,I\n001,1,2,3,4,5,6,7,8,9');
    expect(cells(first.rows[1])).toEqual(['001', '1', '2', '3', '4', '5', '6', '7']);
    expect(cells(second.rows[1])).toEqual(['001', '8', '9']);
  });

  it('menolak data kosong dan kutipan yang belum ditutup', () => {
    expect(() => tables(',,\n , , \n')).toThrow(/tidak berisi data/);
    expect(() => tables('A,B\n1,"data')).toThrow(/tanda kutip/);
  });
});
