const { test } = require('node:test'), assert = require('node:assert/strict'); require('../../public/inti/alat.js');
const { tanggal, gameHariIni, sisaJam, beruntun, matahari } = globalThis.Alat, SEHARI = 864e5, T = Date.parse('2027-01-01T00:00:00+07:00'), kunci = Object.keys(require('../../src/games.js').default);
test('game hari ini berganti tengah malam WIB dan sama untuk semua orang', () => {
  assert.equal(tanggal(T - 1), '2026-12-31'); assert.equal(tanggal(T), '2027-01-01'); assert.notEqual(gameHariIni(kunci, T - 1), gameHariIni(kunci, T)); assert.equal(gameHariIni(kunci, T), gameHariIni(kunci, T + SEHARI - 1)); assert.equal(gameHariIni(kunci, T), gameHariIni([...kunci].reverse(), T));
  assert.equal(sisaJam(T), 24); assert.equal(sisaJam(T + 1), 23); assert.equal(sisaJam(T - 1), 0);
});
test('semua game kebagian giliran sebelum ada yang berulang', () => { assert.equal(new Set(kunci.map((_, i) => gameHariIni(kunci, T + i * SEHARI))).size, kunci.length); });
test('main beruntun naik sekali sehari dan mulai lagi setelah sehari terlewat', () => {
  const satu = beruntun(null, '2026-12-30'); assert.deepEqual(satu, { hari: '2026-12-30', jumlah: 1 }); assert.equal(beruntun(satu, '2026-12-30'), satu, 'permainan kedua di hari yang sama tidak dihitung');
  const dua = beruntun(satu, '2026-12-31'), tiga = beruntun(dua, '2027-01-01'); assert.deepEqual([dua.jumlah, tiga.jumlah], [2, 3]); assert.equal(beruntun(tiga, '2027-01-03').jumlah, 1); assert.equal(beruntun(tiga, '2026-12-31'), tiga, 'jam HP yang mundur tidak menghapus hitungan');
  assert.equal(beruntun({ hari: '2027-01-01' }, '2027-01-02').jumlah, 1); assert.deepEqual([1, 3, 7, 8].map(n => matahari(n).split('class').length - 1), [1, 3, 7, 1]);
});
test('tiap game punya cerita lengkap', () => {
  const cerita = require('../../src/cerita.js').default; assert.deepEqual(Object.keys(cerita).sort(), [...kunci].sort());
  for (const [k, c] of Object.entries(cerita)) { assert.equal(c.tips.length, 3, k); const kata = [...c.cara, ...c.tips, ...c.asli].join(' ').split(/\s+/).length; assert.ok(kata >= 120, `${k}: ${kata} kata`); }
});
