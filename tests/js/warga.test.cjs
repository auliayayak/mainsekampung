const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { load } = require('./main.cjs');

const box = vm.createContext({});
for (const file of ['alat.js', 'kampung.js']) {
  vm.runInContext(readFileSync(join(__dirname, '../../public/inti', file), 'utf8'), box, { filename: file });
}
const { WARGA, wajah } = box.Kampung;

test('semua indeks warga di simulasi punya gambar dan bisa muncul sebagai avatar', () => {
  assert.equal(box.Alat.JUMLAH_WARGA, WARGA.length);
  const muncul = new Set();
  for (let i = 0; i < 200; i++) {
    const nama = 'Warga ' + i;
    const id = wajah(nama);
    assert.ok(WARGA[id]);
    assert.equal(wajah(nama), id);
    muncul.add(id);
  }
  assert.equal(muncul.size, WARGA.length);
});

test('avatar lama tetap pada tiga kelompok dan kelompok keempat masuk daftar baru', () => {
  const hasil = new Map();
  for (const a of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') for (const b of 'abcdefghijklmnopqrstuvwxyz') {
    const nama = a + b;
    const kode = (7 * 37 + a.charCodeAt(0)) * 37 + b.charCodeAt(0);
    const slot = kode % 120;
    if (hasil.has(slot)) continue;
    const id = wajah(nama);
    if (slot < 90) assert.equal(id, kode % 30);
    else assert.ok(id >= 30 && id < WARGA.length);
    hasil.set(slot, id);
  }
  assert.equal(hasil.size, 120);
  for (let i = 0; i < WARGA.length; i++) assert.equal([...hasil.values()].filter(id => id === i).length, 3);
});

test('antrean Kembalian bergilir satu kampung sebelum mengulang', () => {
  const { Sim } = load('kembalian');
  const g = new Sim.Game({ day: 0, seed: 8 });
  const antrean = Array.from({ length: WARGA.length }, () => g.make().who);
  assert.equal(new Set(antrean).size, WARGA.length);
  assert.equal(g.make().who, antrean[0]);
});

const wargaPertama = {
  'bakso-malam': g => { g.step(0.35); return g.queue.find(Boolean).who; },
  'kejar-setoran': g => g.stops[0].wait[0].who,
  'panjat-pinang': g => g.hang,
  kembalian: g => g.line[0].who,
};
for (const [slug, pilih] of Object.entries(wargaPertama)) {
  test(slug + ' bisa dimulai dengan setiap warga', () => {
    const { Sim } = load(slug);
    const ids = new Set();
    for (let seed = 1; seed <= 500 && ids.size < WARGA.length; seed++) {
      const id = pilih(new Sim.Game({ day: 0, seed }));
      assert.ok(WARGA[id]);
      ids.add(id);
    }
    assert.equal(ids.size, WARGA.length);
  });
}
