// Aturan Adu Gasing: sentakan, benturan, pinggir tampah, putaran, lawan, dan papan tombol.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('adu-gasing');
const maju = (g, syarat, batas = 900) => { for (let i = 0; i < batas && !syarat(); i++) g.step(Alat.STEP); assert.ok(syarat(), String(syarat)); };
const lama = (g, s) => { for (let i = 0; i < s * 60; i++) g.step(Alat.STEP); };
/** Permainan yang sudah mulai, tanpa lawan baru. */
const mulai = (day = 0, seed = 5) => { const g = new Sim.Game({ day, seed }); g.tunggu = 1e9; maju(g, () => g.siap); g.me.kebal = 0; return g; };
const lawan = (g, jenis, x, y, o = {}) => { const f = { ...Sim.JENIS[jenis], jenis, id: 99, x, y, vx: 0, vy: 0, putar: 1, turun: 0, dorong: 0, oleng: 0, fase: 'jalan', t: 1e9, putarArah: 1, kena: 9, ...o }; g.lawan.push(f); return f; };
const layar = (x, y) => ({ x: Sim.X + x, y: Sim.Y + y * Sim.PIPIH });
const ketuk = (g, x, y) => { g.point('down', layar(x, y)); g.point('up', layar(x, y)); };

test('ketukan menyentak ke arahnya, dan perlu waktu sebelum bisa lagi', () => {
  const g = mulai(); ketuk(g, 0, -300); assert.ok(g.me.vy < -700 && Math.abs(g.me.vx) < 1); assert.equal(g.siap, false);
  lama(g, 0.2); const v = g.me.vy; ketuk(g, 0, 300); assert.equal(g.me.vy, v, 'belum siap'); maju(g, () => g.siap, 60);
});
test('ketukan yang sedikit terlalu cepat tetap dijalankan begitu siap', () => {
  const g = mulai(); ketuk(g, 0, -300); maju(g, () => g.me.jeda < 0.2); ketuk(g, 0, 300); maju(g, () => g.me.vy > 500, 20);
});
test('menahan jari mengarahkan, melepas berhenti mengarahkan', () => {
  const g = mulai(); g.point('down', layar(200, 0)); maju(g, () => g.me.x > 150); g.point('move', layar(0, 0)); maju(g, () => g.me.x < 60); g.point('up', layar(0, 0)); assert.equal(g.tuju, null);
});
test('sentakan mendorong lawan, dan yang menyentak kehilangan putaran lebih sedikit', () => {
  const g = mulai(), f = lawan(g, 'kayu', 130, 0); ketuk(g, 300, 0); maju(g, () => f.putar < 1, 60); assert.ok(f.vx > 250); assert.ok(g.me.putar > f.putar);
});
test('gasing besi lebih sulit didorong daripada gasing bambu', () => {
  const laju = jenis => { const g = mulai(), f = lawan(g, jenis, 130, 0); ketuk(g, 300, 0); maju(g, () => f.putar < 1, 60); return f.vx; };
  assert.ok(laju('bambu') > laju('kayu') && laju('kayu') > laju('besi'));
});
test('lawan yang keluar tampah memberi poin, beruntun makin besar, dan memulihkan putaran', () => {
  const g = mulai(1); g.me.putar = 0.5; lawan(g, 'kayu', Sim.ARENA + 5, 0); g.step(Alat.STEP); assert.deepEqual([g.hits, g.score, g.combo], [1, 100, 1]); assert.ok(Math.abs(g.me.putar - 0.8) < 1e-9);
  lawan(g, 'kayu', 200, 0, { putar: 0 }); g.step(Alat.STEP); assert.deepEqual([g.hits, g.score], [2, 220]); assert.ok(g.events.some(e => e.type === 'gugur' && e.why === 'rebah'));
});
test('keluar tampah atau kehabisan putaran menghabiskan satu nyawa, lalu kembali ke tengah dan kebal sebentar', () => {
  for (const [ubah, why] of [[{ x: Sim.ARENA + 5 }, 'jatuh'], [{ putar: 0 }, 'rebah']]) {
    const g = mulai(1); g.combo = 3; Object.assign(g.me, ubah); g.step(Alat.STEP); assert.equal(g.lives, 2); assert.equal(g.combo, 0); assert.ok(g.events.some(e => e.type === 'kalah' && e.why === why));
    maju(g, () => g.siap); assert.ok(Math.hypot(g.me.x, g.me.y) < 1 && g.me.kebal > 0 && g.me.putar === 1);
  }
});
test('lawan memberi tanda sebelum menyentak, dan arahnya terkunci supaya bisa dihindari', () => {
  const g = mulai(), f = lawan(g, 'kayu', -250, 0, { t: 0, hati: 0 }); g.step(Alat.STEP); assert.equal(f.fase, 'ancang'); maju(g, () => f.t < 0.15); const arah = f.arah;
  Object.assign(g.me, { x: 0, y: 250 }); maju(g, () => f.fase === 'jalan'); assert.equal(f.arah, arah); assert.ok(f.vx > 400 && Math.abs(f.vy) < 60);
});
test('hari ketujuh ditutup gasing Mbah, dan tantangan harian membatasi tiga lawan', () => {
  assert.equal(Sim.LEVELS[6].lawan.at(-1), 'mbah'); const g = new Sim.Game({ daily: true, seed: 3 }); assert.equal(g.bareng, 1); g.hits = 60; assert.equal(g.bareng, 3); assert.ok(g.galak <= 1.7);
});
test('latihan: lawan diam, jatuh tidak mengurangi nyawa, dan berhenti setelah satu lawan jatuh', () => {
  const g = new Sim.Game({ day: 0, seed: 5 }); g.calm = true; maju(g, () => g.siap && g.saran() === 0); lama(g, 5); assert.equal(g.lawan[0].fase, 'jalan'); assert.ok(Math.hypot(g.me.x, g.me.y) < 1);
  g.me.x = 500; g.step(Alat.STEP); assert.equal(g.lives, 3); maju(g, () => g.siap); g.lawan[0].x = 500; g.step(Alat.STEP); assert.equal(g.hits, 1); lama(g, 2); assert.equal(g.lawan.length, 0);
});
test('papan tombol: panah mengarahkan, Spasi menyentak ke panah atau ke lawan terdekat', () => {
  const g = mulai(); g.key('ArrowLeft', true); lama(g, 0.2); assert.ok(g.me.x < -5); g.key('Space', true); assert.ok(g.me.vx < -700); g.key('ArrowLeft', false); assert.deepEqual([...g.panah()], [0, 0]);
  const h = mulai(); lawan(h, 'kayu', 0, 250); h.key('Space', true); assert.ok(h.me.vy > 700); h.key('ArrowUp', true); h.key('', false); assert.deepEqual([...h.panah()], [0, 0]); assert.equal(h.key('KeyQ', true), false);
});
