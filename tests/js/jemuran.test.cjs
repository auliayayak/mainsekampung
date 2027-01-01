// Aturan Angkat Jemuran: tarikan, sisa yang meluncur, jepitan, awan, kucing, kambing, dan masukan.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('angkat-jemuran');
const { pusat, KOL, BARIS } = Sim;
const lama = (g, s) => { for (let i = 0; i < Math.round(s * 60); i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
/** Jemuran dengan susunan pasti. Gangguan dimatikan sampai diminta. */
const mulai = (peta, opts = {}) => {
  const g = new Sim.Game({ day: 0, seed: 5, ...opts }); for (const k in g.tunggu) g.tunggu[k] = 999;
  peta.forEach((baris, r) => [...baris].forEach((n, k) => { g.tali[r][k].jenis = +n; })); g.events = []; return g;
};
const PETA = ['00012', '12301', '23120', '31203', '12031'];
const tarik = (g, sel) => { sel.forEach(([r, k], i) => g.point(i ? 'move' : 'down', pusat(r, k))); g.point('up', pusat(...sel.at(-1))); };

test('tiga yang sama terangkat, dua belum cukup', () => {
  const g = mulai(PETA); tarik(g, [[0, 0], [0, 1]]); assert.equal(g.hits, 0); assert.equal(ada(g, 'kurang')[0].n, 2);
  tarik(g, [[0, 0], [0, 1], [0, 2]]); assert.equal(g.hits, 3); assert.equal(g.score, 90); assert.equal(ada(g, 'angkat')[0].kena.length, 3);
});
test('macam lain tidak tersambung, yang miring boleh, dan mundur melepas yang terakhir', () => {
  const g = mulai(['01222', '10333', '22011', '33322', '11133']); g.point('down', pusat(0, 0)); g.point('move', pusat(0, 1)); assert.equal(g.rantai.length, 1);
  g.point('move', pusat(0, 0)); g.point('move', pusat(1, 1)); g.point('move', pusat(2, 2)); assert.equal(g.rantai.length, 3); g.point('move', pusat(1, 1)); assert.equal(g.rantai.length, 2);
  g.point('cancel'); assert.equal(g.rantai.length, 0); g.point('up', pusat(1, 1)); assert.equal(g.hits, 0);
});
test('jari yang cepat tidak melompati pakaian di tengah', () => { const g = mulai(['00000', '12312', '23123', '31231', '12312']); g.point('down', pusat(0, 0)); g.point('move', pusat(0, 4)); g.point('up', pusat(0, 4)); assert.equal(g.hits, 5); });
test('sisanya meluncur ke kiri dan talinya penuh lagi', () => {
  const g = mulai(PETA), [, , , a, b] = g.tali[0]; tarik(g, [[0, 0], [0, 1], [0, 2]]); assert.deepEqual([a.k, b.k], [0, 1]); assert.ok(g.tali.every(t => t.length === KOL && t.every((p, k) => p.k === k)));
  assert.ok(g.tali[0][2].x > 1000); lama(g, 1); assert.ok(g.semua.every(p => Math.abs(p.x - pusat(p.r, p.k).x) < 1));
});
test('selalu ada yang bisa ditarik, di semua hari dan tantangan harian', () => {
  for (const opts of [0, 1, 2, 3, 4, 5, 6].map(day => ({ day })).concat({ daily: true })) for (let seed = 1; seed <= 4; seed++) {
    const g = new Sim.Game({ ...opts, seed }); while (g.state === 'play') { Sim.pilot(g, Alat.STEP, Sim.SKILL.jago); g.step(Alat.STEP); g.events.length = 0; assert.ok(g.bisa(), `${JSON.stringify(opts)} bibit ${seed} detik ${g.t.toFixed(1)}`); }
  }
});
test('jepitan yang lepas boleh diangkat sendirian, dan jatuh kalau dibiarkan', () => {
  const g = mulai(PETA); g.tali[1][2].longgar = 0.1; tarik(g, [[1, 2]]); assert.equal(g.hits, 1); assert.equal(g.score, 10); assert.equal(g.lives, 3);
  const h = mulai(PETA), id = h.tali[1][2].id; h.tali[1][2].longgar = 0.1; lama(h, Sim.LEPAS); assert.equal(h.lives, 2); assert.equal(ada(h, 'jatuh').length, 1); assert.ok(!h.semua.some(p => p.id === id));
});
test('awan membasahi satu baris tegak setelah aba-aba, lalu kering lagi', () => {
  const g = mulai(PETA, { day: 1 }); g.tunggu.awan = 0.01; lama(g, 0.1); assert.ok(g.awan); const k = g.awan.k; lama(g, Sim.ANCANG - 0.3); assert.ok(!g.semua.some(p => p.basah)); lama(g, 0.4);
  const basah = g.semua.filter(p => p.basah); assert.ok(basah.length >= 2 && basah.every(p => p.k === k)); g.point('down', pusat(basah[0].r, k)); assert.equal(g.rantai.length, 0); assert.equal(ada(g, 'tahan')[0].why, 'basah');
  lama(g, Sim.BASAH); assert.ok(!g.semua.some(p => p.basah)); assert.equal(g.lives, 3);
});
test('kucing turun kalau sebelahnya diangkat', () => {
  const g = mulai(PETA, { day: 2 }); g.tali[1][1].kucing = true; g.point('down', pusat(1, 1)); assert.equal(g.rantai.length, 0); g.point('up', pusat(1, 1)); tarik(g, [[0, 0], [0, 1], [0, 2]]); assert.ok(!g.semua.some(p => p.kucing)); assert.equal(ada(g, 'turun').length, 1);
});
const kambing = () => { const g = mulai(PETA, { day: 3 }); g.tunggu.kambing = 0.01; lama(g, Sim.JALAN + 0.2); assert.equal(g.kambing.fase, 'makan'); return g; };
test('kambing pergi kalau diketuk, lewat hewannya atau pakaian yang digigit', () => {
  const g = kambing(); g.point('down', { x: g.kambing.x + 40, y: Sim.TANAH - 60 }); assert.equal(g.kambing.fase, 'kabur'); assert.equal(ada(g, 'usir').length, 1); lama(g, Sim.MAKAN); assert.equal(g.lives, 3);
  const h = kambing(), { r, k } = h.kambing.incar; tarik(h, [[r, k]]); assert.equal(h.kambing.fase, 'kabur'); assert.equal(h.hits, 0);
});
test('kambing yang dibiarkan menghabiskan pakaiannya', () => { const g = kambing(), { id } = g.kambing.incar; lama(g, Sim.MAKAN + 0.1); assert.equal(g.lives, 2); assert.ok(!g.semua.some(p => p.id === id)); });
test('papan tombol: Spasi, panah, Spasi, termasuk yang miring', () => {
  const g = mulai(['01222', '10333', '22011', '33322', '11133']); g.cursor = { r: 0, k: 0 }; const tekan = k => { g.key(k, true); g.key(k, false); };
  for (const k of ['Space', 'ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowDown']) tekan(k); assert.equal(g.rantai.length, 3); tekan('Space'); assert.equal(g.hits, 3); g.key(null); assert.equal(g.rantai.length, 0);
});
test('poin tiap potong naik sampai 100', () => { assert.deepEqual([1, 3, 6, 10, 15].map(Sim.poin), [10, 90, 360, 1000, 1500]); });
test('mengangkat cukup banyak berarti menang, kehabisan waktu berarti kehujanan', () => {
  const g = mulai(PETA); g.target = 3; tarik(g, [[0, 0], [0, 1], [0, 2]]); assert.equal(g.state, 'win'); assert.equal(g.stars(), 3); const h = mulai(PETA); lama(h, 61); assert.equal(h.state, 'lose'); assert.equal(h.why, 'magrib');
});
test('latihan: satu jepitan lepas setelah tarikan pertama, tanpa mengurangi nyawa', () => { const g = mulai(PETA); g.calm = true; tarik(g, [[0, 0], [0, 1], [0, 2]]); lama(g, 10); assert.equal(g.semua.filter(p => p.longgar).length, 1); assert.equal(g.lives, 3); assert.equal(BARIS, 5); });
