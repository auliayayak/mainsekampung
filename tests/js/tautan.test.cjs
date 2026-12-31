const { test } = require('node:test'), assert = require('node:assert/strict'); require('../../public/inti/alat.js');
const { tautan, penantang } = globalThis.Alat, HARI = '2027-01-01', baca = cari => penantang(cari, HARI);
test('tautan tantangan membawa nama, skor, dan tanggal', () => {
  for (const nama of ['Budi', "Mbah Jo'", 'Åsa 2', 'A.B-C_d']) assert.deepEqual(baca(tautan({ nama, skor: 2300, hari: HARI })), { nama, skor: 2300, hari: HARI });
  assert.equal(tautan({ skor: 50, hari: HARI }), '?harian&skor=50&hari=2027-01-01'); assert.deepEqual(baca('?harian&skor=50&hari=2026-12-30'), { nama: '', skor: 50, hari: '2026-12-30' });
});
test('tautan tanpa tantangan atau yang isinya tidak wajar diabaikan', () => {
  for (const cari of ['', '?harian', '?harian&dari=Budi', '?skor=0&hari=2027-01-01', '?skor=-5&hari=2027-01-01', '?skor=1e9&hari=2027-01-01', '?skor=99999999&hari=2027-01-01', '?skor=10', '?skor=10&hari=besok', '?skor=10&hari=2026-13-45', '?skor=10&hari=2027-01-02']) assert.equal(baca(cari), null, cari);
});
test('nama yang tidak akan diterima papan skor tidak ditampilkan', () => {
  for (const nama of ['<b>x</b>', 'https://a.id', 'A', 'x'.repeat(15), '   ']) assert.deepEqual(baca(`?dari=${encodeURIComponent(nama)}&skor=10&hari=${HARI}`), { nama: '', skor: 10, hari: HARI }, nama);
});
