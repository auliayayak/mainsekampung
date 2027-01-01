// Aturan Bola Bekel: jumlah biji, pantulan, kerikil, sapuan, dan papan tombol.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('bola-bekel');
const maju = (g, syarat, batas = 600) => { for (let i = 0; i < batas && !syarat(); i++) g.step(Alat.STEP); assert.ok(syarat(), String(syarat)); };
const mulai = (day = 0, seed = 5) => { const g = new Sim.Game({ day, seed }); maju(g, () => g.jeda <= 0); return g; };
const ketuk = (g, x, y) => { g.point('down', { x, y }); g.point('up', { x, y }); };
const diBola = g => [g.ball.x, Sim.LANTAI - g.ball.h];
const emas = g => g.biji.filter(b => !b.kerikil && !b.simpan && !b.ambil);

test('satu lemparan: ambil sebanyak yang diminta, tangkap setelah memantul', () => {
  const g = mulai(); ketuk(g, 500, 500); assert.equal(g.fase, 'udara');
  const [a, b] = emas(g); ketuk(g, a.x, a.y); assert.equal(g.genggam, 1);
  ketuk(g, b.x, b.y); assert.equal(g.genggam, 1, 'kelebihan biji tidak terambil');
  ketuk(g, ...diBola(g)); assert.equal(g.fase, 'udara', 'belum memantul');
  maju(g, () => g.mantul); ketuk(g, ...diBola(g));
  assert.deepEqual([g.fase, g.hits, g.score, g.lives], ['pegang', 1, 100, 3]);
});
test('bola yang jatuh dua kali mengurangi nyawa dan mengembalikan biji', () => {
  const g = mulai(); g.lempar(); g.ambil(0); maju(g, () => g.fase === 'gagal');
  assert.deepEqual([g.lives, g.hits, emas(g).length], [2, 0, 6]); maju(g, () => g.fase === 'pegang');
});
test('bola tidak bisa ditangkap sebelum bijinya cukup', () => {
  const g = mulai(); g.lempar(); maju(g, () => g.mantul); ketuk(g, 500, 300); g.tangkap(); assert.equal(g.hits, 0); assert.equal(g.fase, 'udara');
});
test('menyentuh kerikil menggagalkan lemparan', () => {
  const g = mulai(3); g.lempar(); const k = g.biji.find(b => b.kerikil); ketuk(g, k.x, k.y); assert.deepEqual([g.fase, g.lives], ['gagal', 2]);
});
test('satu sapuan mengambil beberapa biji menurut urutan, dan berhenti di jumlah yang diminta', () => {
  const g = mulai(2); g.biji.forEach((b, i) => Object.assign(b, { x: 150 + i * 130, y: 900 })); g.lempar();
  g.point('down', { x: 60, y: 1100 }); g.point('move', { x: 60, y: 900 }); assert.equal(g.genggam, 0);
  g.point('move', { x: 950, y: 900 }); assert.equal(g.genggam, 2); assert.ok(g.biji[0].ambil && g.biji[1].ambil);
  maju(g, () => g.mantul); g.point('move', { x: g.ball.x, y: Sim.LANTAI - g.ball.h }); assert.equal(g.hits, 2, 'sapuan bisa berakhir di bola');
});
test('jari kedua mengetuk tanpa membuat sapuan jari pertama melompat', () => {
  const g = mulai(2); g.biji.forEach((b, i) => Object.assign(b, { x: 150 + i * 130, y: 900 })); g.lempar();
  g.point('down', { x: 60, y: 1150 }); g.point('down', { x: 800, y: 900 }); assert.equal(g.genggam, 1);
  g.point('move', { x: 62, y: 1150 }); assert.equal(g.genggam, 1);
});
test('papan tombol: panah memilih, Spasi mengambil dan menangkap, Spasi ditahan menyapu', () => {
  const g = mulai(2); g.biji.forEach((b, i) => Object.assign(b, { x: 150 + i * 130, y: 900 }));
  const tekan = c => { g.key(c, true, false); g.key(c, false); };
  tekan('Space'); assert.equal(g.fase, 'udara'); tekan('ArrowRight'); assert.equal(g.cursor, 1);
  g.key('Space', true, false); g.key('ArrowRight', true, false); g.key('ArrowRight', false); g.key('Space', false);
  assert.deepEqual([g.genggam, g.cursor], [2, 2]); maju(g, () => g.mantul); tekan('Enter'); assert.equal(g.hits, 2);
  assert.equal(g.key('KeyP', true, false), false);
});
test('semua biji berjauhan, di dalam arena, dan lantai bersih membuka babak berikutnya', () => {
  for (let seed = 1; seed < 80; seed++) for (const day of [0, 4, 6]) {
    const g = new Sim.Game({ day, seed }); assert.equal(emas(g).length, 6);
    g.biji.forEach((a, i) => { assert.ok(a.x >= 100 && a.x <= 900 && a.y >= 760 && a.y <= 1130); g.biji.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 150)); });
  }
  const g = mulai(0); while (!g.bonus) { if (g.fase === 'pegang') g.lempar(); else { g.ambil(g.biji.findIndex(b => !b.simpan && !b.ambil)); g.tangkap(); } g.step(Alat.STEP); }
  assert.deepEqual([g.hits, g.score, emas(g).length, g.state], [6, 900, 6, 'play']);
});
test('latihan tidak mengurangi nyawa maupun waktu, dan berhenti setelah tangkapan pertama', () => {
  const g = new Sim.Game({ day: 0, seed: 3 }); g.calm = true; maju(g, () => g.saran() === 'bola'); g.lempar(); maju(g, () => g.fase === 'gagal');
  assert.deepEqual([g.lives, g.time], [3, g.level.time]); maju(g, () => g.fase === 'pegang' && g.jeda <= 0);
  g.lempar(); g.ambil(g.saran()); assert.equal(g.saran(), null); maju(g, () => g.mantul); g.tangkap(); maju(g, () => g.jeda <= 0);
  g.lempar(); assert.equal(g.fase, 'pegang'); g.calm = false; g.lempar(); assert.equal(g.fase, 'udara');
});
