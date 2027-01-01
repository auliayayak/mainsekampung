// Aturan Ular Naga: barisan, gerbang, tabrakan, kambing, anak iseng, pagar, dan masukan.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('ular-naga');
const lama = (g, s) => { for (let i = 0; i < s * 60; i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
/** Lapangan kosong, naga di (x, y) menghadap a, dengan n anak berbaris lurus di belakangnya. */
const mulai = ({ day = 0, x = 500, y = 1000, a = -Math.PI / 2, n = 0, gerbang = true } = {}) => {
  const g = new Sim.Game({ day, seed: 5 }); g.datang = () => { g.anak.length = g.level.anak; }; g.anak = []; g.benda = []; g.level.anak = 0; if (!gerbang) g.gerbang.pindah = 1e9;
  Object.assign(g.me, { x, y, a, mau: a }); g.s = 2000; g.jejak = [[0, x - Math.cos(a) * 2000, y - Math.sin(a) * 2000], [2000, x, y]];
  for (let i = 1; i <= n; i++) g.naga.push({ id: i, x, y, gabung: 1, s: i * Sim.SELA, p: 2000 - i * Sim.SELA }); return g;
};
const anak = (x, y, o) => ({ x, y, id: 99, t: 1, iseng: false, tenaga: 2.2, dari: null, ...o });

test('teman yang didekati ikut di ekor barisan', () => {
  const g = mulai({ n: 1, gerbang: false }); g.anak = [anak(500, 850)]; lama(g, 1.5); assert.equal(g.naga.length, 2); assert.equal(g.naga[1].id, 99); assert.equal(ada(g, 'ikut')[0].n, 2);
  const [a, b] = g.naga.map(f => g.letak(f)); assert.ok(Math.abs(b.y - a.y - Sim.SELA) < 2);
});
test('barisan menyusuri jejak kepala, juga di belokan', () => {
  const g = mulai({ n: 6, gerbang: false }), dulu = []; g.point('down', { x: 800, y: 700 }); for (let i = 0; i < 120; i++) { g.step(Alat.STEP); dulu.push([g.s, g.me.x, g.me.y]); }
  const f = g.naga[1], p = g.letak(f), q = dulu.reduce((a, b) => Math.abs(b[0] - g.s + f.s) < Math.abs(a[0] - g.s + f.s) ? b : a); assert.ok(Math.hypot(p.x - q[1], p.y - q[2]) < 5);
});
test('tiap anak dihitung saat ia sendiri lewat gerbang, dan poinnya naik sampai 200', () => {
  const g = mulai({ y: 820, n: 3 }); lama(g, 0.7); assert.equal(g.hits, 0); lama(g, 0.15); assert.equal(g.hits, 1); lama(g, 1.2); assert.deepEqual([g.hits, g.score, g.naga.length], [3, 50 + 65 + 80, 0]); assert.equal(ada(g, 'rombongan')[0].n, 3);
  assert.equal(Sim.poin(1), 50); assert.equal(Sim.poin(11), 200); assert.equal(Sim.poin(40), 200);
});
test('lewat tanpa barisan tidak berarti apa-apa, dan dari atas pun boleh', () => {
  const g = mulai({ y: 800 }); lama(g, 1); assert.deepEqual([g.hits, g.lewat.length], [0, 0]); const h = mulai({ y: 560, a: Math.PI / 2, n: 1 }); lama(h, 1.2); assert.equal(h.hits, 1);
});
test('menabrak buntut membubarkan dari titik itu, dan anaknya menunggu dijemput lagi', () => {
  const g = mulai({ n: 12, y: 700, gerbang: false }); for (let i = 0; i < 200 && g.fase === 'main'; i++) { g.me.mau = g.me.a + 1.5; g.step(Alat.STEP); }
  const e = ada(g, 'tabrak')[0]; assert.equal(e.why, 'buntut'); assert.equal(g.lives, 2); assert.ok(g.naga.length >= Sim.AMAN); assert.equal(g.naga.length + g.anak.length, 12);
  for (const b of g.anak) assert.ok(b.x >= Sim.KIRI && b.x <= Sim.KANAN && b.y >= Sim.ATAS && b.y <= Sim.BAWAH);
  lama(g, Sim.JATUH + 0.1); assert.equal(g.fase, 'main'); assert.ok(g.me.kebal > 0);
});
test('penjaga gerbang dan benda mengurangi satu nyawa saja, lalu kebal sebentar', () => {
  const g = mulai({ x: 500 + Sim.GERBANG, y: 850, n: 2 }); lama(g, 1); assert.deepEqual([g.lives, ada(g, 'tabrak')[0].why, g.naga.length], [2, 'gerbang', 0]); g.anak = []; lama(g, 2.4); assert.equal(g.lives, 2);
  const h = mulai({ gerbang: false }); h.benda = [{ jenis: 'sumur', x: 500, y: 800, r: 62 }]; lama(h, 1); assert.deepEqual([h.lives, ada(h, 'tabrak')[0].why], [2, 'benda']);
});
test('pagar hanya membelokkan, dan naga tidak pernah macet di sudut', () => {
  for (const a of [0, 1, 2, 3, 4, 5, 6]) { const g = mulai({ a, gerbang: false }); g.calm = true; for (let k = 0; k < 12; k++) { const s = g.s; lama(g, 1); assert.ok(g.s - s > 120, `arah ${a}, detik ${k}: ${g.s - s}`); } assert.equal(g.lives, 3); }
  const g = mulai({ gerbang: false }); g.calm = true; g.key('ArrowRight', true); lama(g, 8); const s = g.s; lama(g, 1); assert.ok(g.s - s > 120);
});
test('kambing memberi aba-aba, lalu memutus barisan tanpa mengurangi nyawa', () => {
  const g = mulai({ n: 8, y: 560, gerbang: false }); g.lari = () => {}; g.kambing = [{ x: 18, y: 560 + Sim.SELA * 4, arah: 1, r: 34, fase: 'ancang', t: 0, n: 0 }]; lama(g, Sim.ANCANG - 0.1); assert.equal(g.naga.length, 8); assert.equal(g.kambing[0].fase, 'ancang');
  lama(g, 2.6); assert.equal(g.lives, 3); assert.equal(ada(g, 'putus').length, 1); assert.ok(g.naga.length < 5 && g.naga.length > 1); assert.equal(g.naga.length + g.anak.length, 8);
});
test('jalur kambing tidak melewati gerbang atau benda', () => {
  for (let seed = 1; seed < 60; seed++) { const g = new Sim.Game({ day: 6, seed }); g.jeda = 0; g.lepas(Alat.STEP); for (const b of g.kambing) { assert.ok(Math.abs(b.y - g.gerbang.y) > 100); for (const o of g.benda) assert.ok(Math.abs(b.y - o.y) > o.r + 50); } }
});
test('anak iseng kabur, lalu capek dan bisa dijemput', () => {
  const g = mulai({ gerbang: false }), b = anak(500, 820, { iseng: true }); g.anak = [b]; lama(g, 0.5); assert.ok(b.y < 800 && b.lari); for (let i = 0; i < 900 && g.anak.length; i++) { g.tuju = { x: b.x, y: b.y }; g.step(Alat.STEP); } assert.equal(g.naga.length, 1); assert.ok(g.t < 8, String(g.t));
});
test('gerbang pindah setelah seluruh rombongan lewat, dan tidak menabrak selama berlari', () => {
  const g = mulai({ day: 2, y: 800, n: 2 }); lama(g, 0.72); assert.equal(g.gerbang.pindah, 0); lama(g, 0.5); assert.ok(g.gerbang.pindah > 0); assert.ok(Math.hypot(g.gerbang.x - 500, g.gerbang.y - 700) > 150); assert.equal(ada(g, 'pindah').length, 1); assert.equal(g.kena(g.gerbang.x + Sim.GERBANG, g.gerbang.y), null);
});
test('tiap hari dimulai dengan lapangan yang lega', () => {
  for (const day of [0, 1, 2, 3, 4, 5, 6]) for (let seed = 1; seed < 40; seed++) {
    const g = new Sim.Game({ day, seed }); assert.equal(g.anak.length, g.level.anak); for (const b of g.benda) { assert.ok(Math.hypot(b.x - 500, b.y - 1010) > b.r + 110, `hari ${day + 1}, bibit ${seed}`); assert.ok(Math.hypot(Math.max(0, Math.abs(b.x - 500) - Sim.GERBANG), b.y - 700) > b.r + 60, `hari ${day + 1}, bibit ${seed}`); }
    for (const a of g.anak) { assert.equal(g.kena(a.x, a.y), null, `hari ${day + 1}, bibit ${seed}`); }
  }
});
test('jari menunjuk tujuan, lalu naga lurus setelah sampai; panah langsung mengarahkan', () => {
  const g = mulai({ gerbang: false }); g.point('down', { x: 760, y: 900 }); lama(g, 0.8); assert.ok(g.me.x > 560); lama(g, 1.2); assert.equal(g.tuju, null);
  const o = mulai({ gerbang: false }); o.point('down', { x: 566, y: 985 }); lama(o, 1); assert.equal(o.tuju, null); // titik di dalam putaran tersempit tidak membuat naga berputar terus
  assert.ok(g.key('ArrowLeft', true)); lama(g, 1); assert.ok(Math.cos(g.me.a) < -0.95); g.key('ArrowLeft', false); g.key('', false); assert.equal(g.tombol.size, 0); assert.equal(g.key('KeyQ', true), false); g.point('hover', { x: 500, y: 500 }); assert.equal(g.tuju, null);
});
test('latihan: menabrak tidak mengurangi nyawa, dan panahnya menunjuk teman lalu gerbang', () => {
  const g = new Sim.Game({ day: 0, seed: 5 }); g.calm = true; assert.equal(g.saran(), 0); assert.ok(g.terdekat); while (!g.hits && g.t < 60) { Sim.pilot(g, Alat.STEP, Sim.SKILL.ceroboh); g.step(Alat.STEP); } assert.ok(g.hits > 0); assert.equal(g.lives, 3); assert.equal(g.time, g.level.time);
});
test('pemain yang kebal terus pun tidak melampaui batas server', async () => {
  const { default: config } = await import('../../src/games.js'), l = config['ular-naga'].limits; let banyak = 0;
  for (const panjang of [1, 4, 12]) for (const seed of [3]) { const g = new Sim.Game({ daily: true, seed }); while (g.state === 'play') { g.me.kebal = 9; Sim.pilot(g, Alat.STEP, { pikir: 0.05, rabun: 0, panjang, meleset: 0 }); g.step(Alat.STEP); } banyak = Math.max(banyak, g.hits); assert.ok(g.hits <= l.max_hits && g.hits * l.seconds_per_hit <= g.t, `${g.hits} dalam ${g.t}`); assert.ok(g.score <= g.hits * l.hit); }
  assert.ok(banyak > 60, String(banyak));
});
