// Aturan Giring Bebek: bebek menjauh dan berkumpul, pintu, padi, genangan, sepeda, biawak, dan masukan.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('giring-bebek');
const lama = (g, s) => { for (let i = 0; i < Math.round(s * 60); i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Sawah kosong dengan bebek di titik yang diberikan. Penggembala jauh di pojok. */
const mulai = (bebek = [], opts = {}) => {
  const g = new Sim.Game({ day: 0, seed: 5, ...opts }), contoh = g.bebek[0]; g.padi = []; g.genangan = []; g.giliran = 999; g.events = [];
  g.bebek = bebek.map(([x, y], i) => ({ ...contoh, id: i + 1, x, y, vx: 0, vy: 0, tuju: null, bandel: false, g: 0 })); taruh(g, 20, 1080); return g;
};
const taruh = (g, x, y) => { Object.assign(g.me, { x, y, vx: 0, vy: 0 }); g.ke = { x, y }; };

test('bebek lari menjauh dari penggembala, dan tidak peduli kalau ia jauh', () => {
  const g = mulai([[500, 700]]); taruh(g, 500, 850); lama(g, 0.6); assert.ok(g.bebek[0].y < 640, `${g.bebek[0].y}`); const h = mulai([[500, 700]]); lama(h, 0.6); assert.ok(jarak(h.bebek[0], { x: 500, y: 700 }) < 40);
});
test('yang terpencar berkumpul lagi saat digiring, kecuali si bandel', () => {
  const [patuh, bandel] = [false, true].map(bandel => { const g = mulai([[340, 700], [400, 700], [370, 740], [560, 720]]); g.bebek[3].bandel = bandel; taruh(g, 720, 720); lama(g, 0.5); taruh(g, 20, 1080); lama(g, 1.2); return jarak(g.bebek[3], g.bebek[1]); });
  assert.ok(patuh < 110 && bandel > patuh + 25, `${patuh} ${bandel}`);
});
test('terlalu dekat membuat bebek kaget, sebentar saja', () => { const g = mulai([[500, 700]]); taruh(g, 500, 740); lama(g, 0.05); assert.equal(ada(g, 'kaget').length, 1); assert.ok(g.bebek[0].panik > 0); taruh(g, 20, 1080); lama(g, 1); assert.equal(g.bebek[0].panik, 0); });
test('hanya lewat pintu, tidak bisa menembus pagar', () => {
  const g = mulai([[250, 560]]); taruh(g, 250, 700); lama(g, 1); assert.equal(g.hits, 0); assert.ok(g.bebek[0].y >= Sim.ATAS);
  const h = mulai([[500, 560]]); taruh(h, 500, 700); lama(h, 1); assert.deepEqual([h.hits, h.bonus, h.score, h.bebek.length], [1, 1, 200, 0]);
});
test('masuk beruntun bernilai sampai 100, dan rombongan yang tidak lengkap tanpa bonus', () => {
  assert.deepEqual([0, 1, 5, 20].map(Sim.poin), [50, 60, 100, 100]); const g = mulai([[480, 520], [520, 520], [500, 560]]); g.masuk(g.bebek[0]); g.masuk(g.bebek[0]); assert.equal(g.score, 110); g.t += Sim.RAPAT + 1; g.hilang = 1; g.masuk(g.bebek[0]); assert.deepEqual([g.score, g.bonus, ada(g, 'lengkap').length], [160, 0, 0]);
});
test('rombongan berikutnya datang setelah kandang ditutup, dan target yang tercapai berarti menang', () => {
  const g = mulai([[500, 500]]); g.masuk(g.bebek[0]); assert.equal(g.bebek.length, 0); lama(g, 1.1); assert.equal(g.bebek.length, g.level.isi); g.hits = g.target - 1; g.masuk(g.bebek[0]); assert.deepEqual([g.state, g.stars()], ['win', 3]);
});
test('padi yang dimakan terlalu lama mengurangi satu nyawa, dan bisa diselamatkan', () => {
  const sawah = () => { const g = mulai([[794, 872]]); g.padi = [{ x: 794, y: 872, makan: 0, botak: 0 }]; return g; };
  const g = sawah(); lama(g, Sim.MAKAN - 0.3); assert.equal(g.lives, 3); lama(g, 0.6); assert.deepEqual([g.lives, ada(g, 'padi').length], [2, 1]); assert.ok(g.padi[0].botak > 0 && g.bebek[0].kenyang > 0); lama(g, 3); assert.equal(g.lives, 2);
  const h = sawah(); lama(h, 1.5); const m = h.padi[0].makan; assert.ok(m > 1); taruh(h, 940, 900); lama(h, 2); assert.equal(h.lives, 3); assert.ok(h.padi[0].makan < m);
});
test('bebek betah di genangan sampai didekati', () => {
  const g = mulai([[500, 700]]); g.genangan = [{ x: 500, y: 700 }]; taruh(g, 500, 880); lama(g, 0.8); assert.ok(Sim.diAir(g.genangan[0], g.bebek[0])); assert.equal(ada(g, 'cebur').length, 1); taruh(g, 500, 800); lama(g, 0.8); assert.ok(!Sim.diAir(g.genangan[0], g.bebek[0]));
});
test('sepeda memberi aba-aba, lalu hanya menabrak yang ada di jalan, paling banyak satu', () => {
  for (const [y, sisa] of [[Sim.JALAN, 2], [Sim.JALAN + 120, 3]]) { const g = mulai([[480, y], [540, y], [600, y]], { day: 3 }); g.hidup = () => {}; g.giliran = 0; g.atur = n => n === 'sepeda'; lama(g, Sim.ANCANG); assert.equal(g.lives, 3); assert.equal(ada(g, 'sepeda').length, 1); lama(g, 3); assert.deepEqual([g.lives, g.bebek.length, g.gangguan], [sisa, sisa, null]); }
});
test('biawak mengincar yang paling jauh, dan kabur kalau didatangi', () => {
  const siap = () => { const g = mulai([[300, 900], [800, 600]], { day: 4 }); g.hidup = () => {}; g.giliran = 0; lama(g, 0.05); assert.equal(g.gangguan.jenis, 'biawak'); assert.equal(g.incaran().id, 2); return g; };
  const g = siap(); lama(g, 9); assert.deepEqual([g.lives, g.bebek.map(b => b.id)], [2, [1]]); assert.equal(ada(g, 'terbang')[0].why, 'biawak');
  const h = siap(); lama(h, Sim.ANCANG + 0.2); taruh(h, clampX(h.gangguan.x), h.gangguan.y); lama(h, 0.1); assert.equal(ada(h, 'usir').length, 1); h.giliran = 99; lama(h, 3); assert.deepEqual([h.lives, h.gangguan], [3, null]);
});
const clampX = x => Math.min(960, Math.max(40, x));
test('pintu berpindah hanya di hari yang memakainya, dan selalu ke tempat lain', () => {
  const g = new Sim.Game({ day: 2, seed: 9 }); let dulu = g.pintu.ke; for (let i = 0; i < 12; i++) { g.bebek = []; g.datang(); assert.notEqual(g.pintu.ke, dulu); dulu = g.pintu.ke; } const h = new Sim.Game({ day: 0, seed: 9 }); h.bebek = []; h.datang(); assert.equal(h.pintu.ke, 500);
});
test('penggembala mengikuti jari dan panah, dan berhenti saat jendela ditinggal', () => {
  const g = mulai(); g.datang = () => {}; taruh(g, 500, 900); g.point('down', { x: 800, y: 900 }); lama(g, 1.2); assert.ok(Math.abs(g.me.x - 800) < 12); g.point('move', { x: 5000, y: -50 }); assert.ok(g.ke.x < 1000 && g.ke.y >= Sim.ATAS); g.point('cancel'); lama(g, 0.4); assert.ok(Math.abs(g.me.x - 800) < 60);
  const x = g.me.x; assert.ok(g.key('ArrowLeft', true)); lama(g, 0.5); assert.ok(g.keyboard && g.me.x < x - 120); g.point('hover', { x: 900, y: 900 }); assert.ok(g.keyboard); g.key('', false); assert.equal(g.tombol.size, 0); const diam = g.me.x; lama(g, 0.6); assert.ok(Math.abs(g.me.x - diam) < 50); assert.equal(g.key('KeyA', true), false); assert.equal(g.key('Space', true), false);
});
test('latihan tidak mengurangi nyawa dan waktu, dan tanpa gangguan', () => { const g = mulai([[794, 872]], { day: 6 }); g.padi = [{ x: 794, y: 872, makan: 0, botak: 0 }]; g.calm = true; g.giliran = 0; const t = g.time; lama(g, 5); assert.deepEqual([g.lives, g.time, g.gangguan], [3, t, null]); });
test('semua tetap di sawah, dan jumlahnya cocok', () => {
  for (const day of [0, 3, 5, 6]) for (let seed = 1; seed < 6; seed++) { const g = new Sim.Game({ day, seed }); while (g.state === 'play') { Sim.pilot(g, Alat.STEP, Sim.SKILL.biasa); g.step(Alat.STEP); for (const b of g.bebek) { assert.ok(Number.isFinite(b.x + b.y)); if (!b.tuju) assert.ok(b.x >= Sim.KIRI && b.x <= Sim.KANAN && b.y >= Sim.ATAS - 20 && b.y <= Sim.BAWAH, `${b.x} ${b.y}`); } } assert.ok(g.hits <= g.target); }
});
