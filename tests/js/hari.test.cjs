const { test } = require('node:test'), assert = require('node:assert/strict'); require('../../public/inti/alat.js');
const { tanggal, gameHariIni, sisaJam } = globalThis.Alat, SEHARI = 864e5, T = Date.parse('2027-01-01T00:00:00+07:00'), kunci = Object.keys(require('../../src/games.js').default);
test('game hari ini berganti tengah malam WIB dan sama untuk semua orang', () => {
  assert.equal(tanggal(T - 1), '2026-12-31'); assert.equal(tanggal(T), '2027-01-01'); assert.notEqual(gameHariIni(kunci, T - 1), gameHariIni(kunci, T)); assert.equal(gameHariIni(kunci, T), gameHariIni(kunci, T + SEHARI - 1)); assert.equal(gameHariIni(kunci, T), gameHariIni([...kunci].reverse(), T));
  assert.equal(sisaJam(T), 24); assert.equal(sisaJam(T + 1), 23); assert.equal(sisaJam(T - 1), 0);
});
test('semua game kebagian giliran sebelum ada yang berulang', () => { assert.equal(new Set(kunci.map((_, i) => gameHariIni(kunci, T + i * SEHARI))).size, kunci.length); });
