// Aturan Kunang-Kunang: menutup lingkaran, yang padam, tawon, kelelawar, angin, toples, dan masukan.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('kunang-kunang'), TAU = Math.PI * 2;
const lama = (g, s) => { for (let i = 0; i < Math.round(s * 60); i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
/** Sawah yang diam: kunang-kunang dan tawon hanya ada di titik yang diberikan. */
const mulai = (kunang = [], tawon = [], opts = {}) => {
  const g = new Sim.Game({ day: 0, seed: 5, ...opts }); g.hidup = () => {}; g.kunang = kunang.map(([x, y], i) => ({ id: i, kel: 0, x, y, vx: 0, vy: 0, g: 0, t: 1 })); g.tawon = tawon.map(([x, y]) => ({ x, y, vx: 0, vy: 0, ke: null, hinggap: 0, marah: 0, g: 0 })); return g;
};
/** Menarik jari melingkar. `putaran` kurang dari 1 berarti berhenti sebelum ujungnya bertemu. */
const lingkar = (g, x, y, r, putaran = 1.05, angkat = true) => { const p = i => ({ x: x + Math.cos(i) * r, y: y + Math.sin(i) * r }); g.point('down', p(0)); for (let i = 1; i <= 40; i++) { g.point('move', p(i / 40 * TAU * putaran)); lama(g, 1 / 60); } lama(g, 0.2); if (angkat) { g.point('up', p(TAU * putaran)); lama(g, 0.1); } };

test('hanya yang ada di dalam lingkaran yang tertangkap', () => {
  const g = mulai([[500, 600], [540, 620], [460, 580], [800, 600]]); lingkar(g, 500, 600, 110); assert.equal(ada(g, 'tangkap')[0].n, 3); assert.deepEqual([g.hits, g.score, g.kunang.length, g.lives], [3, Sim.poin(3, 0), 1, 3]); assert.equal(g.kunang[0].x, 800);
});
test('searah atau berlawanan jarum jam sama saja', () => { for (const arah of [1.05, -1.05]) { const g = mulai([[500, 600]]); lingkar(g, 500, 600, 110, arah); assert.equal(g.hits, 1); } });
test('jari yang diangkat saat ujungnya hampir bertemu tetap menutup lingkaran', () => {
  const g = mulai([[500, 600]]); lingkar(g, 500, 600, 110, 0.88); assert.equal(g.hits, 1); const h = mulai([[500, 600]]); lingkar(h, 500, 600, 110, 0.6); assert.deepEqual([h.hits, h.lives, h.kain.length], [0, 3, 0]);
});
test('coretan bolak-balik bukan lingkaran', () => { const g = mulai([[500, 600]]); g.point('down', { x: 300, y: 598 }); for (let i = 0; i < 6; i++) { g.point('move', { x: i % 2 ? 300 : 700, y: 600 + i }); lama(g, 0.25); } assert.equal(g.hits, 0); assert.ok(g.panjang <= Sim.PANJANG + 20); });
test('yang sedang padam tidak ikut tertangkap', () => {
  const g = mulai([[500, 600]], [], { day: 1 }); g.terang = () => 0; lingkar(g, 500, 600, 110); assert.equal(ada(g, 'padam').length, 1); assert.deepEqual([g.hits, g.kunang.length, g.lives], [0, 1, 3]);
  const h = new Sim.Game({ day: 1, seed: 3 }); let nyala = 0, padam = 0; for (let i = 0; i < 240; i++) { h.step(Alat.STEP); h.terang(h.kunang[0]) ? nyala++ : padam++; } assert.ok(nyala > padam && padam > 40, `${nyala} ${padam}`);
});
test('tawon di dalam lingkaran menyengat, dan isinya lepas', () => {
  const g = mulai([[500, 600]], [[520, 610]]); lingkar(g, 500, 600, 110); assert.equal(ada(g, 'sengat').length, 1); assert.deepEqual([g.hits, g.lives, g.kunang.length, g.combo], [0, 2, 1, 0]);
  for (let i = 0; i < 2; i++) { lama(g, Sim.SAKIT); lingkar(g, 500, 600, 110); } assert.deepEqual([g.state, g.why], ['lose', 'tawon']);
});
test('tawon yang hanya menyenggol tepi tidak dihitung, dan yang di dalam diberi tanda dulu', () => {
  const g = mulai([[500, 600]], [[500 + 104, 600]]); lingkar(g, 500, 600, 110); assert.deepEqual([g.hits, g.lives], [1, 3]);
  const h = mulai([[500, 600]], [[500, 600]]); lingkar(h, 500, 600, 110, 0.75, false); assert.equal(h.rawan.length, 1); h.point('cancel'); lama(h, 0.2); assert.deepEqual([h.lives, h.kain.length, h.rawan.length], [3, 0, 0]);
});
test('kelelawar memberi aba-aba, lalu hanya merobek selendang yang terbentang', () => {
  for (const bentang of [true, false]) {
    const g = mulai([], [], { day: 2 }); g.giliran = 0; lama(g, 0.05); assert.equal(g.gangguan.jenis, 'kelelawar'); assert.equal(g.kelelawar(), null); const y = g.gangguan.y; if (bentang) { g.point('down', { x: 500, y: y - 120 }); g.point('move', { x: 500, y: y + 120 }); } lama(g, Sim.ANCANG - 0.1); assert.equal(g.lives, 3); lama(g, 2.6);
    assert.deepEqual([g.lives, ada(g, 'robek').length, g.kain.length], bentang ? [2, 1, 0] : [3, 0, 0]); assert.equal(g.gangguan, null);
  }
});
test('angin mendorong kawanan setelah aba-aba', () => {
  const g = new Sim.Game({ day: 3, seed: 8 }); g.giliran = 0; lama(g, 0.05); assert.equal(g.gangguan.jenis, 'angin'); for (const k of g.kawan) Object.assign(k, { x: 500, ke: { x: 500 + g.gangguan.arah * 20, y: 9999 } }); lama(g, Sim.ANCANG - 0.1); const x = g.kawan[0].x; lama(g, 1); assert.ok((g.kawan[0].x - x) * g.gangguan.arah > 60);
});
test('tiap sepuluh ekor memberi 150 poin, dan target yang tercapai berarti menang', () => {
  const g = mulai(Array.from({ length: 10 }, (_, i) => [470 + i * 6, 600])); lingkar(g, 500, 600, 110); assert.deepEqual([g.hits, g.bonus, g.score], [10, 1, Sim.poin(10, 0) + 150]); g.kunang = Array.from({ length: 10 }, (_, i) => ({ id: i, kel: 0, x: 470 + i * 6, y: 600 })); lama(g, Sim.JEDA); lingkar(g, 500, 600, 110); assert.deepEqual([g.state, g.stars(), g.bonus], ['win', 3, 2]);
});
test('makin banyak sekaligus, makin besar nilai tiap ekor, paling tinggi 60', () => {
  for (let n = 1; n < 9; n++) assert.ok(Sim.poin(n + 1, 0) / (n + 1) >= Sim.poin(n, 0) / n); for (let n = 1; n < 20; n++) assert.ok(Sim.poin(n, 99) <= n * 60); assert.ok(Sim.poin(5, 0) > 1.8 * [0, 1, 2, 3, 4].reduce((a, i) => a + Sim.poin(1, i), 0));
});
test('jari yang terus berputar bisa menangkap lagi tanpa diangkat', () => { const g = mulai([[500, 600]]); lingkar(g, 500, 600, 110, 1.05, false); assert.equal(g.hits, 1); g.kunang = [{ id: 9, kel: 0, x: 500, y: 600 }]; for (let i = 0; i <= 80; i++) { g.point('move', { x: 500 + Math.cos(i / 32 * TAU) * 110, y: 600 + Math.sin(i / 32 * TAU) * 110 }); lama(g, 1 / 60); } assert.equal(g.hits, 2); });
test('papan tombol: Spasi membentangkan, panah berkeliling, dan melepas tombol di luar jendela menggulungnya', () => {
  const g = mulai([[700, 700]]); assert.ok(g.key('Space', true)); assert.ok(g.key('Space', true, true)); g.key('Space', false); assert.ok(g.keyboard && g.tahan); g.me = { x: 600, y: 600 };
  for (const k of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) { g.key(k, true); lama(g, 0.32); g.key(k, false); } lama(g, 0.1); assert.equal(g.hits, 1); g.key('ArrowLeft', true); lama(g, 0.6); assert.ok(g.kain.length > 2); g.key('', false); assert.deepEqual([g.kain.length, g.tahan, g.tombol.size], [0, false, 0]); assert.equal(g.key('KeyA', true), false);
});
test('latihan tidak mengurangi nyawa dan waktu, dan tanpa gangguan', () => {
  const g = mulai([[500, 600]], [[510, 600]], { day: 6 }); g.calm = true; const t = g.time; g.giliran = 0; lingkar(g, 500, 600, 110); lama(g, 1); assert.deepEqual([g.lives, g.time, g.gangguan, ada(g, 'sengat').length], [3, t, null, 1]);
});
test('semua penghuni tetap di arena, dan kawanan selalu terisi lagi', () => {
  for (const day of [0, 3, 4, 6]) for (let seed = 1; seed < 6; seed++) { const g = new Sim.Game({ day, seed }); while (g.state === 'play') { Sim.pilot(g, Alat.STEP, Sim.SKILL.jago); g.step(Alat.STEP); for (const k of g.kawan) assert.ok(k.x >= 150 && k.x <= 850 && k.y > 450 && k.y < 860); assert.equal(g.kunang.length + g.lahir.length, g.level.isi); } for (const f of g.kunang) assert.ok(f.x > -60 && f.x < 1060 && f.y > Sim.ATAS && f.y < Sim.BAWAH); }
});
